"""Colab LongCat bridge. Only the supervisor submits or deletes paid runtimes."""

import argparse
import json
import logging
import math
import os
import queue
import re
import shutil
import subprocess
import sys
import threading
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from bundle import ARCHIVE_SHA, REVISION, bundle, sha, sources
from colab_cli.client import Client, Prod
from colab_cli.runtime import ColabRuntime
from filelock import FileLock
from google.auth.transport.requests import AuthorizedSession
from google.oauth2.credentials import Credentials

logging.disable(logging.CRITICAL)
os.environ["COLAB_CLI_REQUEST_TIMEOUT"] = "10"
ARCHIVE = Path.home() / ".cache" / "heartword" / f"{REVISION}.tgz"
MAX_RATE = 20
MAX_RECOVERIES = 2
CAPACITY = 2
FAILED = 3
LOST = 4


def connect():
    session = AuthorizedSession(
        Credentials.from_authorized_user_file(os.environ["HEARTWORD_COLAB_CREDENTIALS"])
    )
    user = session.get("https://www.googleapis.com/oauth2/v2/userinfo", timeout=12)
    user.raise_for_status()
    if user.json().get("email") != os.environ["HEARTWORD_COLAB_ACCOUNT"]:
        raise ValueError("Wrong Google account")
    return session


def save(path, record):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(record, indent=2), encoding="utf8")
    tmp.replace(path)


def log(*args):
    with open(p / "events.log", "a", encoding="utf8") as f:
        print(time.strftime("%Y-%m-%dT%H:%M:%S"), *args, file=f)


def api(method, path, **kw):
    return s.request(
        method,
        "https://colaboratory.googleapis.com/v1beta/" + path,
        headers={"x-goog-user-project": os.environ["HEARTWORD_COLAB_PROJECT"]},
        timeout=8,
        **kw,
    )


def get(path):
    r = api("GET", path)
    r.raise_for_status()
    return r.json()


def inventory():
    return [v["name"] for v in get("runtimes").get("runtimes", [])]


def usage():
    u = Client(Prod(), s).get_consumption_user_info()
    return u.paid_compute_units_balance, u.consumption_rate_hourly, u.assignments_count


def allocate(name, req, gpu, shape):
    r = api(
        "POST",
        "runtimes",
        params={"runtimeId": name.split("/")[1], "requestId": req},
        json={
            "runtimeSpec": {
                "variant": "VARIANT_GPU",
                "accelerator": gpu,
                "shape": shape,
            }
        },
    )
    log("create", gpu, shape, r.status_code)
    op = r.json()
    if r.ok and op.get("name", "").startswith("operations/"):
        (p / (req + ".op")).write_text(op["name"])
    if not r.ok and "error" not in op:
        return 3
    deadline = time.monotonic() + 120
    while "error" not in op and not op.get("done"):
        if time.monotonic() > deadline:
            raise TimeoutError("Create status unknown")
        assert op["name"].startswith("operations/")
        time.sleep(2)
        op = get(op["name"])
    if "error" in op:
        err = op["error"]
        code = err.get("code")
        log(
            "error",
            code,
            err.get("status"),
            [v.get("reason") for v in err.get("details", [])],
            re.findall(
                "unavailable|capacity|quota|insufficient|exhausted|unsupported|eligible|captcha|verification|consent|challenge|limit",
                err.get("message", "").lower(),
            ),
        )
        if re.search(
            "captcha|verification|consent|challenge|quota|limit",
            err.get("message", ""),
            re.I,
        ):
            return 3
        return (
            CAPACITY
            if any(v.get("reason") == "NO_RUNTIMES" for v in err.get("details", []))
            else 3
        )
    return 0


def device_ok(gpu, hw):
    if not re.fullmatch(r"[a-zA-Z0-9 .()_-]+, *[0-9]+", hw):
        return False
    model, mem = hw.split(",")
    return (gpu == "A100" and "A100" in model and 79000 <= int(mem) <= 83000) or (
        gpu == "G4" and "RTX PRO 6000" in model.upper() and int(mem) >= 90000
    )


def guard_seconds(allowance, rate, started):
    # Dispatch has already set aside 0.5 CU. Measure time since the actual
    # create request and leave ten more seconds for the kernel round trip.
    elapsed = max(0, time.monotonic() - started)
    return int(allowance * 3600 / rate - elapsed - 10)


def worker(name, req, gpu, allowance, warm=False, started=None):
    if started is None:
        started = time.monotonic()
    info = get(name)
    spec = info["runtimeSpec"]
    log("allocated", spec)
    if spec["accelerator"] != gpu:
        return CAPACITY
    for _ in range(5):
        b, rate, n = usage()
        if n == 1 and 0 < rate <= MAX_RATE:
            break
        if n > 1 or rate > 20:
            return 3
        time.sleep(2)
    else:
        return 3
    log("meter", b, rate, n)
    ci = info["connectionInfo"]
    kernel = ColabRuntime(ci["url"], ci["token"])

    def run(code):
        out = kernel.execute_code(code, timeout=35)
        for msg in out:
            if msg.get("output_type") == "error":
                log("kernel error", msg.get("ename"))
        return "".join(
            x.get("text", "") for x in out if x.get("output_type") == "stream"
        ).strip()

    try:
        for attempt in range(2):
            try:
                hw = run(
                    "import subprocess; print(subprocess.check_output(['nvidia-smi','--query-gpu=name,memory.total','--format=csv,noheader,nounits'],text=True).strip())"
                )
                break
            except (RuntimeError, TimeoutError):
                if attempt:
                    raise
                log("retry preflight on same assignment")
                kernel.stop()
                ci = get(name)["connectionInfo"]
                kernel = ColabRuntime(ci["url"], ci["token"])

        log("device MiB", hw)
        save(p / (req + ".gpu"), dict(hardware=hw, rate=rate))
        if not device_ok(gpu, hw):
            return CAPACITY
        from types import SimpleNamespace

        from colab_cli.contents import ContentsClient

        files = ContentsClient(SimpleNamespace(url=ci["url"], token=ci["token"]))
        checkpoint = p / "saved.json"
        recovering = checkpoint.exists()
        tag = "hw" + req.replace("-", "")
        files.upload(str(p / "job.zip"), tag + ".zip")

        def up(file, remote):
            files.upload(str(p / file), remote)

        if recovering:
            meta = json.loads(checkpoint.read_text())
            assert meta["owner"] != name and meta["job"] == sha(
                (p / "job.zip").read_bytes()
            )
            for i in range(meta["count"]):
                up(f"state{i}.bin", f"part{i}.bin")
            up("saved.json", "resume.json")
            log("uploaded external checkpoint", meta["sha"])
        seconds = guard_seconds(allowance, rate, started)
        assert seconds > 250
        reply = run(f"""import subprocess,sys,threading,zipfile,hashlib
from pathlib import Path
from google.colab import runtime
warm={warm}
if not warm:
    timer=threading.Timer({seconds},runtime.unassign)
    timer.daemon=True
    timer.start()
src=next(x/'{tag}.zip' for x in (Path('/content'),Path('/'),Path.cwd()) if (x/'{tag}.zip').exists())
assert hashlib.sha256(src.read_bytes()).hexdigest()=='{sha((p / "job.zip").read_bytes())}'
dest=Path('/content/{tag}' if warm else '/content/hw')
dest.mkdir()
with zipfile.ZipFile(src) as z:z.extractall(dest)
if warm:
    assert Path('/content/hw/candidate.mp4').exists()
    assert not (Path('/content/hw')/'next').exists()
    for file in ['ack.bin','resume.json','failure.txt']:
        (src.parent/file).unlink(missing_ok=True)
    (src.parent/'report.json').write_text('{{"status":"starting"}}')
launcher=subprocess.Popen([sys.executable,'-u','launch.py',str(src.parent)]+(['warm'] if warm else []),cwd=dest,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
print('started')""")
        assert reply == "started"
        log(
            "started",
            "warm" if warm else "resume" if recovering else "original",
            "remaining" if warm else "timer",
            seconds,
        )
        last = None
        ack = False

        def download(remote, local, client=None):
            client = client or files
            for tries in range(5):
                try:
                    client.download(remote, str(p / local))
                    return
                except Exception:
                    if tries == 4:
                        raise
                    time.sleep(2)
                    c = get(name)["connectionInfo"]
                    client = ContentsClient(
                        SimpleNamespace(url=c["url"], token=c["token"])
                    )

        time.sleep(4)
        while True:
            download("report.json", "report.json")
            d = json.loads((p / "report.json").read_text())
            events = d.get("events", [])
            phase = (d["status"], d.get("stages", []), events[-1:] or [])
            if phase != last:
                log("progress", *phase)
                last = phase
            if d["status"] == "failed":
                download("failure.txt", req + ".failure")
                return 3
            if d["status"] == "checkpoint" and not ack or d["status"] == "output":
                final = d["status"] == "output"
                if not final and recovering:
                    raise ValueError("Unexpected checkpoint")
                prefix = "result" if final else "state"
                assert 0 < d["count"] < 80

                # The remote writer holds the parts stable until acknowledgement.
                # Bound concurrency and use independent clients for parallel reads.
                def part(i):
                    client = ContentsClient(
                        SimpleNamespace(url=ci["url"], token=ci["token"])
                    )
                    download(f"part{i}.bin", f"{prefix}{i}.bin", client)

                with ThreadPoolExecutor(max_workers=3) as pool:
                    list(pool.map(part, range(d["count"])))
                data = b"".join(
                    (p / f"{prefix}{i}.bin").read_bytes() for i in range(d["count"])
                )
                assert sha(data) == d["sha"] and len(data) == d["size"]
                log("verified", prefix, len(data), sha(data))
                if final:
                    if recovering and (
                        "HW restored 2" not in events
                        or "HW first 1" in events
                        or "HW first 2" in events
                    ):
                        raise ValueError("Checkpoint ignored")
                    if not recovering and not ack:
                        raise ValueError("Missing checkpoint")
                    if "HW finished 8" not in events:
                        raise ValueError("Incomplete first segment")
                    (p / "candidate.mp4").write_bytes(data)
                    return 0
                assert "HW finished 2" in events
                d.update(owner=name, job=sha((p / "job.zip").read_bytes()))
                save(checkpoint, d)
                up("saved.json", "ack.bin")
                ack = True
            time.sleep(4)
    finally:
        kernel.stop()


def clean(name):
    for i in range(8):
        try:
            r = api("DELETE", name, params={"allowMissing": "true"})
            log("delete", r.status_code)
            if r.ok and name not in inventory():
                log("verified absent")
                return
        except Exception as e:
            log("cleanup retry", type(e).__name__)
        time.sleep(3)
    raise RuntimeError("cleanup")


def preflight(limit):
    if not math.isfinite(limit) or limit <= 0:
        raise ValueError("Invalid CU limit")
    b, rate, n = usage()
    if not math.isfinite(b) or b < limit or n or rate or inventory():
        raise RuntimeError("Check balance or active sessions")
    keys = {
        (x["key"]["accelerator"], x["key"]["shape"])
        for x in get("runtimespecs")["runtimeSpecs"]
        if x.get("eligible")
    }
    choices = [
        pair
        for pair in [("G4", "SHAPE_STANDARD"), ("A100", "SHAPE_HIGHMEM")]
        if pair in keys
    ]
    if not choices:
        raise RuntimeError("No eligible GPU")
    return b, choices


def monitor(name, req, gpu, remaining, started, entry, baseline, limit):
    # Bill the entire request window using the highest measured rate. Leave
    # cleanup margin and stop if either observed draw or elapsed time exhausts it.
    rate = MAX_RATE
    proc = subprocess.Popen(
        [
            sys.executable,
            "-B",
            __file__,
            "--worker",
            str(p),
            name,
            req,
            gpu,
            str(remaining),
            "--started",
            str(started),
            *(["--warm"] if entry.get("reused") else []),
        ],
        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        while True:
            try:
                rc = proc.wait(timeout=6)
                if rc == FAILED and name not in inventory():
                    return LOST
                return rc
            except subprocess.TimeoutExpired:
                pass
            # Retry only read-only telemetry. Never repeat the create request.
            for retry in range(3):
                if (time.monotonic() - started) * rate / 3600 >= remaining:
                    return FAILED
                try:
                    b, current, n = usage()
                    if name not in inventory():
                        return LOST
                    break
                except Exception as exc:
                    log("telemetry read failed", type(exc).__name__, retry + 1)
                    if retry == 2:
                        return FAILED
                    time.sleep(2)
            if n != 1 or not 0 < current <= MAX_RATE or not math.isfinite(b):
                return FAILED
            rate = entry["rate"] = max(current, entry.get("rate", 0))
            if (
                baseline - b >= limit - 0.5
                or (time.monotonic() - started) * rate / 3600 >= remaining
            ):
                log("budget stop")
                return FAILED
    finally:
        if proc.poll() is None:
            proc.kill()
            proc.wait()


def idle_balance():
    for _ in range(12):
        b, current, n = usage()
        if n == current == 0 and not inventory():
            return b
        time.sleep(3)
    else:
        raise RuntimeError("Unconfirmed shutdown")


def attempt(gpu, shape, remaining, receipt, session=None):
    req = str(uuid.uuid4())
    warm = bool(session and session.get("name"))
    name = session["name"] if warm else "runtimes/hw-" + req
    if not warm and (inventory() or usage()[2]):
        raise RuntimeError("Active runtime")
    entry = dict(
        requestId=req, runtime=name, gpu=gpu, shape=shape, status="pending", reused=warm
    )
    receipt["attempts"].append(entry)
    save(p / "usage.json", receipt)
    start = session["since"] if warm else time.monotonic()
    rc = FAILED
    try:
        if warm and inventory() != [name]:
            return FAILED
        rc = 0 if warm else allocate(name, req, gpu, shape)
        if rc == 0:
            # Allocation alone never constitutes a completed render.
            rc = FAILED
            entry["status"] = "allocated"
            b, rate, n = usage()
            if n == 1 and 0 < rate <= MAX_RATE:
                entry["rate"] = rate
            if (
                n > 1
                or rate > MAX_RATE
                or receipt["startingCU"] - b >= receipt["limitCU"] - 0.5
            ):
                return FAILED
            try:
                rc = monitor(
                    name,
                    req,
                    gpu,
                    remaining,
                    start,
                    entry,
                    receipt["startingCU"],
                    receipt["limitCU"],
                )
            except Exception as exc:
                log("monitor held", type(exc).__name__)
                return FAILED
        return rc
    finally:
        keep = rc == 0 and session is not None and session["more"]
        if keep:
            session.update(
                name=name,
                gpu=gpu,
                shape=shape,
                since=time.monotonic(),
                rate=entry.get("rate", MAX_RATE),
            )
        else:
            clean(name)
            if warm:
                session.pop("name")
        elapsed = (session["since"] if keep else time.monotonic()) - start
        if (p / (req + ".gpu")).exists():
            info = json.loads((p / (req + ".gpu")).read_text())
            entry.update(
                hardware=info["hardware"], rate=max(entry.get("rate", 0), info["rate"])
            )
        # Only an explicit capacity rejection with no assignment has no billable window.
        rate = (
            0
            if rc == CAPACITY and entry["status"] == "pending"
            else entry.get("rate", MAX_RATE)
        )
        entry.update(
            elapsedSeconds=elapsed,
            estimatedCU=elapsed * rate / 3600,
            status={0: "completed", CAPACITY: "unavailable", LOST: "lost"}.get(
                rc, "held"
            ),
        )
        receipt["estimatedCU"] += entry["estimatedCU"]
        receipt["endingCU"] = usage()[0] if keep else idle_balance()
        save(p / "usage.json", receipt)


def authorized(index=None):
    print("authorize" if index is None else f"authorize {index}", flush=True)
    if index is None:
        return sys.stdin.readline().strip() == "approved"
    # A disconnected supervisor must not keep a warm runtime indefinitely.
    answer = queue.Queue()
    threading.Thread(
        target=lambda: answer.put(sys.stdin.readline().strip()), daemon=True
    ).start()
    return answer.get(timeout=45) == "approved"


def dispatch(limit, baseline, choices, session=None):
    receipt = dict(
        version="1.6",
        limitCU=limit,
        startingCU=baseline,
        endingCU=baseline,
        estimatedCU=0,
        attempts=[],
        recoveries=0,
    )
    # No provider switching. Retry only confirmed capacity misses or loss with
    # a locally verified checkpoint. Never retry an unknown create or model error.
    for gpu, shape in choices:
        misses = 0
        while misses < 3:
            spent = max(receipt["estimatedCU"], baseline - receipt["endingCU"])
            remaining = limit - spent - 0.5
            if remaining * 3600 / MAX_RATE < 330 or not (
                authorized(session["index"]) if session else authorized()
            ):
                return receipt
            rc = (
                attempt(gpu, shape, remaining, receipt, session)
                if session
                else attempt(gpu, shape, remaining, receipt)
            )
            if rc == 0:
                receipt.update(
                    status="completed",
                    gpu=gpu,
                    hardware=receipt["attempts"][-1]["hardware"],
                    outputSha256=sha((p / "candidate.mp4").read_bytes()),
                )
                return receipt
            if rc == CAPACITY:
                if gpu == "G4":
                    break
                misses += 1
                if misses < 3:
                    time.sleep(45)
                continue
            if (
                rc == LOST
                and (p / "saved.json").exists()
                and receipt["recoveries"] < MAX_RECOVERIES
            ):
                receipt["recoveries"] += 1
                log("confirmed loss, resuming on new runtime")
                continue
            return receipt
    return receipt


def batch(root, ids, limit, baseline, choices):
    """Run sequentially under the account lock. No receipts until shutdown."""
    global p
    jobs = []
    if not ids or len(set(ids)) != len(ids):
        raise ValueError("Expected unique reservations")
    for rid in ids:
        if not re.fullmatch(r"[\w-]+", rid):
            raise ValueError("Invalid reservation")
        job = root / "assets" / "generated" / "lip-sync" / ("colab-" + rid)
        work = root / "colab-jobs" / rid
        work.mkdir(parents=True, exist_ok=False)
        request = (job / "request.json").read_bytes()
        if json.loads(request)["limitCU"] != limit:
            raise ValueError("Unexpected run limit")
        bundle(ARCHIVE, job, work)
        jobs.append((job, work, sha(request)))
    session = {}
    receipts = []
    balance = baseline
    spent = 0
    try:
        for index, (job, p, digest) in enumerate(jobs):
            session.update(index=index, more=index + 1 < len(jobs))
            # Each attempt measures from the preceding handoff, including
            # validation and upload. A delayed balance update is not a refund.
            available = limit - max(spent, baseline - balance)
            options = (
                [(session["gpu"], session["shape"])] if "name" in session else choices
            )
            result = dispatch(available, balance, options, session)
            result.update(limitCU=limit, availableCU=available, requestSha256=digest)
            receipts.append(result)
            balance = result["endingCU"]
            spent += result["estimatedCU"]
            if result.get("status") != "completed":
                result["status"] = "held"
                break
            shutil.copyfile(p / "candidate.mp4", job / "candidate.mp4")
    finally:
        if "name" in session:
            clean(session["name"])
            if receipts:
                receipts[-1]["estimatedCU"] += (
                    (time.monotonic() - session["since"]) * session["rate"] / 3600
                )
        end = idle_balance()
        if receipts:
            receipts[-1]["endingCU"] = end
        # A raised dispatch (for example an unresolved create operation)
        # cannot certify the interrupted reservation or any unstarted jobs.
        # Preserve earlier completed takes after independently checking idle.
        confirmed = jobs if sys.exc_info()[0] is None else jobs[: len(receipts)]
        for index, (job, work, digest) in enumerate(confirmed):
            receipt = (
                receipts[index]
                if index < len(receipts)
                else dict(
                    status="held",
                    version="1.6",
                    limitCU=limit,
                    requestSha256=digest,
                    reason="batch stopped",
                )
            )
            receipt["shutdownVerified"] = True
            save(job / "colab.json", receipt)


def main():
    global s, p
    parser = argparse.ArgumentParser()
    parser.add_argument("--prepare", action="store_true")
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--directory", type=Path)
    parser.add_argument("--work", type=Path)
    parser.add_argument("--warm", action="store_true")
    parser.add_argument("--started", type=float)
    parser.add_argument("--batch", type=Path)
    parser.add_argument("--worker", nargs=5)
    args = parser.parse_args()
    if not __debug__:
        raise RuntimeError("Python optimizations disable integrity guards")
    if args.prepare:
        import requests

        r = requests.get(
            f"https://codeload.github.com/meituan-longcat/LongCat-Video/tar.gz/{REVISION}",
            timeout=120,
        )
        r.raise_for_status()
        if sha(r.content) != ARCHIVE_SHA:
            raise ValueError("LongCat archive mismatch")
        ARCHIVE.parent.mkdir(parents=True, exist_ok=True)
        ARCHIVE.write_bytes(r.content)
        sources(ARCHIVE)
        return 0
    s = connect()
    if args.worker:
        work, name, req, gpu, remaining = args.worker
        p = Path(work)
        return worker(name, req, gpu, float(remaining), args.warm, args.started)
    limit = float(os.environ["HEARTWORD_RUN_CU"])
    with FileLock(str(ARCHIVE.parent / "colab.lock"), timeout=0):
        b, choices = preflight(limit)
        if args.batch:
            batch(
                args.directory,
                json.loads(args.batch.read_text(encoding="utf8")),
                limit,
                b,
                choices,
            )
            return 0
        if args.check:
            sources(ARCHIVE)
            print(json.dumps(dict(ready=True, balanceCU=b)))
            return 0
        p = args.work
        p.mkdir(parents=True, exist_ok=False)
        job = args.directory
        request_hash = sha((job / "request.json").read_bytes())
        bundle(ARCHIVE, job, p)
        receipt = dispatch(limit, b, choices)
        receipt["shutdownVerified"] = True
        receipt["requestSha256"] = request_hash
        if receipt.get("status") != "completed":
            receipt["status"] = "held"
            save(job / "colab.json", receipt)
            return FAILED
        shutil.copyfile(p / "candidate.mp4", job / "candidate.mp4")
        save(job / "colab.json", receipt)
        return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:
        # Provider exceptions may include authenticated URLs. Never expose those.
        print(type(exc).__name__, file=sys.stderr)
        sys.exit(FAILED)
