"""Opt-in Hatam Mark 11 operator queue. Run as python -m scripts.packet.mark11."""

import json
import math
import os
import re
import subprocess
import sys
import time
import uuid
from pathlib import Path
from urllib.error import HTTPError

from . import vast, worker as w


def ledger(queue, action, state):
    result = subprocess.run(
        ["node", "--import", "tsx", str(w.HERE / "ledger.ts"), queue["database"],
         queue["project"], action], input=json.dumps(state).encode(),
        capture_output=True, timeout=30)
    w.require(result.returncode == 0, "Check Mark 11 budget, duplicate claims and ledger.")


def prepare(root, queue):
    engine = queue["engine"]
    w.require(not (root / "results.json").exists(), "Batch already has results.")
    w.require(engine in ("ltx", "longcat") and queue["allowVast"] is True
              and os.getenv("HEARTWORD_PACKET_ENCODER", "gpu") == "gpu",
              "Require a GPU queue with private Vast transfer approved.")
    jobs = {}
    for row in queue["takes"]:
        key = row["id"]
        w.require(str(uuid.UUID(key)) == key and key not in jobs
                  and 0 < row["stepSeconds"] <= row["warmSeconds"] < 4800,
                  "Invalid or duplicate take.")
        folder = root / ("packet-" + key)
        w.require(not any((folder / f).exists() for f in
                          ("candidate.mp4", "lease.json", "packet.json", "armed")),
                  "Take already attempted.")
        digest = w.sha((folder / "request.json").read_bytes())
        w.require(row["requestSha256"] == digest, "Approved request changed.")
        # Keep identical bytes in memory. Refresh only expiring download links.
        files = w.payload(engine, folder, links=b"")
        w.require(w.sha((folder / "request.json").read_bytes()) == digest,
                  "Request changed during preparation.")
        jobs[key] = files
    w.require(jobs, "Empty queue.")
    return jobs


def pack(jobs, engine):
    first = next(iter(jobs.values()))
    files = {k: v for k, v in first.items() if k.endswith((".py", ".sh"))}
    for script in (["complete.py", "reuse.py"] if engine == "longcat" else ["complete.py"]):
        files[script] = (w.HERE / script).read_bytes().replace(b"\r\n", b"\n")
    if engine == "ltx":
        files["links"] = w.signed_models()
    prefixes = []
    for i, job in enumerate(jobs.values()):
        prefixes.append(f"{i}-")
        for name in ("reference.png", "job.json", "speech.wav"):
            if name in job:
                files[f"{i}-{name}"] = job[name]
    files["batch.json"] = json.dumps(prefixes).encode()
    files["inputs.txt"] = "".join(w.sha(v) + "  " + k + "\n" for k, v in files.items()).encode()
    return files


def download(ftp, directory, state):
    outputs = state["outputs"]
    for i, key in enumerate(state["members"]):
        if key in outputs:
            continue
        try:
            with ftp.open(f"{i}-candidate.sha") as marker:
                expected = marker.read(65).decode()
        except FileNotFoundError:
            break
        tmp = directory / (key + ".part")
        ftp.get(f"{i}-candidate.mp4", str(tmp))
        w.require(tmp.stat().st_size and w.sha(tmp.read_bytes()) == expected,
                  "Candidate transfer checksum mismatch.")
        tmp.rename(tmp.with_suffix(".mp4"))
        outputs[key] = expected
        state["received"][key] = time.time()
        w.save(directory / "progress.json", state)


class ProjectedTimeout(w.Hold):
    pass


def slow_steps(log, baseline, remaining):
    """Use only consecutive warm samples of the same denoising pass."""
    matches = re.findall(rb"(\d+)/(\d+)\s*\[[^\]\r\n]*?,\s*([\d.]+)s/it\]", log)
    if len(matches) < 2:
        return False
    previous, current = matches[-2:]
    step, total = int(current[0]), int(current[1])
    pace = min(float(previous[2]), float(current[2]))
    return (previous[1] == current[1] and int(previous[0]) == step - 1
            and 3 <= step < total - 1 and pace > 2 * baseline
            and pace * (total - step) + 60 > remaining)


def monitor(ftp, channel, directory, state):
    started = {}
    last_probe = 0
    while True:
        done = channel.exit_status_ready()
        download(ftp, directory, state)
        count = len(state["outputs"])
        if done or count == len(state["members"]):
            w.require(count == len(state["members"]), "Incomplete batch. Inspect renderer.")
            return
        now = time.time()
        remaining = state["deadline"] - now
        if count not in started:
            try:
                ftp.stat(f"{count}-started")
                log_start = ftp.stat("worker.log").st_size
                started[count] = now
                state.setdefault("renderStarts", {})[state["members"][count]] = now
                last_probe = now
            except FileNotFoundError:
                pass
        # Exclude model installation and first-take warmup from pace comparisons.
        # Stop at a take boundary if observed throughput cannot fit another take.
        if count in started and count >= 2 and count - 1 in started:
            prev = state["members"][count - 1]
            current = state["members"][count]
            ratio = (started[count] - started[count - 1]) / state["baseline"][prev]
            estimate = ratio * state["baseline"][current]
            if ratio > 2 and now == started[count] and estimate + 60 > remaining:
                state["slowRatio"] = ratio
                raise ProjectedTimeout("Warm pace projects a timeout.")
        if count in started and now - last_probe >= 20:
            last_probe = now
            size = ftp.stat("worker.log").st_size
            with ftp.open("worker.log") as log:
                log.seek(max(log_start, size - 8192))
                if slow_steps(log.read(8192), state["takes"][count]["stepSeconds"], remaining):
                    raise ProjectedTimeout("Sustained slow steps project a timeout.")
        if remaining <= 60:
            raise ProjectedTimeout("Rental window exhausted.")
        time.sleep(4)


def balance(call, provider):
    if provider == "packet":
        return call("wallet")["balance_cents"]
    return vast.credit(call) * 100


def attempt(queue, root, jobs, provider, call):
    engine = queue["engine"]
    packet = provider == "packet"
    files = pack(jobs, engine)
    if packet:
        limit = 150 if engine == "longcat" else 75
        state = w.options(call, engine, limit)
        state["seconds"] = int(3600 * limit / state["hourlyCents"]) - 600
    else:
        state = vast.quote(call, engine)
    w.require(not call("instances" if packet else "instances/")["instances"],
              "Provider account busy.")
    before = balance(call, provider)
    w.require(before >= state["limitCents"], "Insufficient existing credit.")
    identity = uuid.uuid4()
    directory = root / (provider + "-run-" + identity.hex)
    directory.mkdir()
    rows = [{k: r[k] for k in ("id", "warmSeconds", "stepSeconds", "requestSha256")}
            for r in queue["takes"] if r["id"] in jobs]
    state.update(id=str(identity), name="hw-" + identity.hex[:20], engine=engine,
                 provider=provider, members=list(jobs), takes=rows, outputs={}, received={},
                 baseline={r["id"]: r["warmSeconds"] for r in rows},
                 inputs={k: w.sha(v) for k, v in files.items() if k not in ("links", "inputs.txt")},
                 beforeCents=before, started=time.time())
    state["deadline"] = state["started"] + state["seconds"]
    w.save(directory / "lease.json", state)
    w.arm(directory, ["-m", "scripts.packet.mark11"])
    try:
        ledger(queue, "reserve", state)
        w.require(time.time() < state["deadline"] - 60, "Expired quote.")
    except BaseException:
        (directory / "cancelled").touch()
        raise
    try:
        try:
            connection = (w.rent if packet else vast.rent)(call, state, directory)
        except HTTPError as error:
            if (not packet or error.code != 409 or "instance" in state
                    or call("instances")["instances"] or (directory / "owner.json").exists()):
                raise
            error.close()
            (directory / "cancelled").touch()
            state["reason"] = "capacity"
        except w.StartupTimeout:
            w.require(packet and state.get("instance"), "Startup ownership unknown.")
            state["reason"] = "startup timeout"
        else:
            state["connected"] = time.time()
            try:
                w.render(connection, state, directory, files,
                         lambda ftp, channel: monitor(ftp, channel, directory, state))
                state["reason"] = "complete"
            except ProjectedTimeout as error:
                state["reason"] = str(error)
    finally:
        (directory / "release").touch()
        if state.get("instance"):
            w.wait_removed(directory)
            owner = w.read(directory / "owner.json")
            w.require(owner["name"] == state["name"] and owner["instance"] == state["instance"],
                      "Release identity mismatch.")
            w.require(not call("instances" if packet else "instances/")["instances"],
                      "Provider release uncertain.")
        state["finished"] = time.time()
        state.setdefault("reason", "held for reconciliation")
        w.save(directory / "receipt.json", state)

    after = balance(call, provider)
    cost = math.ceil(round(before - after, 8))
    state.update(afterCents=after, costCents=cost)
    w.save(directory / "receipt.json", state)
    w.require(cost == 0 if state["reason"] == "capacity" else 0 < cost <= state["limitCents"],
              "Uncertain debit. Reconcile before retrying.")
    ledger(queue, "settle", state)
    return directory, state


def run(root, queue, packet):
    jobs = prepare(root, queue)
    results = {}
    for provider in ("packet", "vast"):
        call = packet if provider == "packet" else vast.api()
        directory, state = attempt(queue, root, jobs, provider, call)
        for key, digest in state["outputs"].items():
            path = directory / (key + ".mp4")
            w.require(w.sha(path.read_bytes()) == digest, "Stored candidate changed.")
            results[key] = dict(path=str(path), sha256=digest, provider=provider)
            del jobs[key]
        w.save(root / "results.json", results)
        if not jobs:
            return
        w.require(state["reason"] != "complete", "Missing completed takes.")
    raise w.Hold("Vast did not complete the remaining takes. No further rentals.")


def main():
    w.require(os.getenv("HEARTWORD_PACKET_ENABLED") == "1", "Packet disabled.")
    action, path = sys.argv[1:]
    root = Path(path).resolve(strict=True)
    if action == "watch":
        state = w.read(root / "lease.json")
        if state["provider"] == "vast":
            return vast.watch(vast.api(), root, state)
        return w.watch(w.api(w.secret("packet")), root, state)
    w.require(action == "run" and os.getenv("HEARTWORD_MARK11_FALLBACK") == "1",
              "Mark 11 fallback disabled.")
    import paramiko

    with w.exclusive_controller():
        run(root, w.read(root / "queue.json"), w.api(w.secret("packet")))


if __name__ == "__main__":
    try:
        main()
    except w.Hold as error:
        sys.exit(str(error))
    except Exception as error:
        sys.exit(type(error).__name__ + ": inspect receipts and provider dashboards.")
