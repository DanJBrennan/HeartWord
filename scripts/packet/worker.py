"""One isolated, metered Packet instance per HeartWord candidate.

The API key never leaves the controller. An independent process owns shutdown
even when the renderer exits unexpectedly. No POST is replayed automatically.
"""

import base64
import hashlib
import io
import tempfile
from contextlib import contextmanager
import json
import os
import re
import shlex
import subprocess
import sys
import time
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, Request, build_opener

HERE = Path(__file__).resolve().parent
API = "https://dash.packet.ai/api/v2/"
PRODUCTS = {"rtx6000": "cmkjtxmp20000asi3ermfys2t", "a100": "cmpbsav5r0x1d2oa8fdmbigmo"}
REV = "69ecadd4932572caf956135d41cbcdbd697aa442"


class Hold(Exception):
    """Safe to show in the production monitor."""


def require(condition, message):
    if not condition:
        raise Hold(message)


def emit(line):
    print(line, flush=True)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def save(path, value):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(value, indent=2), encoding="utf8")
    # A Windows reader (including the watchdog) can briefly block replacement.
    # Retry only the atomic local rename, never a provider request.
    for retry in range(21):
        try:
            tmp.replace(path)
            return
        except PermissionError:
            if retry == 20:
                raise
            time.sleep(.1)


def read(path):
    return json.loads(path.read_bytes())


def secret(name):
    token = os.environ.get(
        "HEARTWORD_PACKET_TOKEN" if name == "packet" else "HEARTWORD_PACKET_HF_TOKEN",
        "",
    ).strip()
    if not token and os.name == "nt":
        path = Path(os.environ["LOCALAPPDATA"]) / "HeartWord" / (name + ".xml")
        if path.is_file():
            token = (
                subprocess.check_output(
                    [
                        "pwsh",
                        "-NoProfile",
                        "-NonInteractive",
                        "-Command",
                        "$s=Import-Clixml -LiteralPath $env:HW_SECRET_FILE;[Net.NetworkCredential]::new('', $s).Password",
                    ],
                    timeout=15,
                    stderr=subprocess.DEVNULL,
                    env={**os.environ, "HW_SECRET_FILE": str(path)},
                )
                .decode()
                .strip()
            )
    require(
        token and not any(c.isspace() for c in token),
        "Missing or invalid " + name + " credential.",
    )
    return token


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def api(token, base=API):
    opener = build_opener(NoRedirect)

    def call(path, method="GET", body=None, key=None):
        headers = {
            "Authorization": "Bearer " + token,
            "Content-Type": "application/json",
            "User-Agent": "HeartWord/0.1 (Packet GPU controller)",
        }
        if key:
            headers["Idempotency-Key"] = key
        req = Request(
            base + path,
            method=method,
            headers=headers,
            data=json.dumps(body).encode() if body else None,
        )
        with opener.open(req, timeout=18) as response:
            data = response.read()
            return json.loads(data) if data else {}

    return call


def options(call, engine, limit, *, parallel=False):
    gpu = os.getenv("HEARTWORD_PACKET_GPU", "rtx6000")
    require(
        gpu in PRODUCTS and (engine == "ltx" or gpu == "rtx6000"),
        "Select rtx6000 for LongCat or rtx6000 or a100 for LTX.",
    )
    region = int(os.getenv("HEARTWORD_PACKET_REGION_ID", "84"))
    data = call("instances/launch-options")
    if parallel and engine == "ltx" and not os.getenv("HEARTWORD_PACKET_GPU"):
        available = {p["id"]: p.get("available") for p in data["products"]}
        if (available.get(PRODUCTS["rtx6000"]) is False
                and available.get(PRODUCTS["a100"]) is True):
            gpu = "a100"
            region = int(os.getenv("HEARTWORD_PACKET_REGION_ID", "99"))
    require(any(r["id"] == region for r in data["regions"]), "Unknown Packet region.")
    item = next((p for p in data["products"] if p["id"] == PRODUCTS[gpu]), None)
    require(
        item
        and item["billingType"] == "hourly"
        and item["gpuCount"] == 1
        and item["diskGb"] >= 120
        and item["vramGb"] >= 80,
        "Unsupported Packet product.",
    )
    rate = item["pricePerHourCents"]
    require(
        isinstance(rate, int) and 0 < rate <= 80 and item["minimumCents"] <= limit,
        "Packet rate exceeds the configured allowance.",
    )
    require(
        parallel or not call("instances")["instances"],
        "Packet account busy. Finish the existing rental before starting another.",
    )
    balance = call("wallet")["balance_cents"]
    require(balance >= limit, "Insufficient Packet wallet balance.")
    return dict(
        engine=engine,
        gpu=gpu,
        region=region,
        hourlyCents=rate,
        beforeCents=balance,
        limitCents=limit,
    )


def signed_models():
    # Exchange the gated repository credential locally for short-lived file URLs.
    token = secret("hf")
    opener = build_opener(NoRedirect)
    repo = "Lightricks/LTX-2.5"
    expected = {
        name: h
        for h, name in (
            line.split()
            for line in (HERE / "hf-models.txt").read_text().splitlines()
            if line.strip()
        )
    }
    with opener.open(
        "https://huggingface.co/api/models/"
        + repo
        + "/revision/"
        + REV
        + "?blobs=true",
        timeout=25,
    ) as response:
        files = json.load(response)["siblings"]
    result = []
    for file in files:
        name = Path(file["rfilename"]).name
        if name not in expected or file.get("lfs", {}).get("sha256") != expected[name]:
            continue
        url = (
            "https://huggingface.co/"
            + repo
            + "/resolve/"
            + REV
            + "/"
            + file["rfilename"]
        )
        try:
            with opener.open(
                Request(
                    url, headers={"Authorization": "Bearer " + token}, method="HEAD"
                ),
                timeout=25,
            ):
                raise Hold("Expected a signed model URL.")
        except HTTPError as error:
            location = error.headers.get("Location", "")
            require(
                error.code == 302 and location.startswith("https://"),
                "Check Hugging Face LTX model access.",
            )
            result.append(
                dict(path=name, size=file["size"], sha=expected.pop(name), url=location)
            )
    require(not expected and len(result) == 6, "Pinned LTX weights do not match.")
    return json.dumps(result).encode()


def conditioning(prompt, directory):
    target = directory / "ctx.safetensors"
    user = os.getenv("LTX_SSH_USER", "")
    host = os.getenv("LTX_SSH_HOST", "")
    require(
        all(re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9_.-]*", v) for v in (host, user)),
        "Invalid LTX SSH destination.",
    )
    backend = os.getenv("HEARTWORD_PACKET_MAC_BACKEND", "")
    python = os.getenv("HEARTWORD_PACKET_MAC_PYTHON", "")
    require(
        backend.startswith("/") and python.startswith("/"),
        "Set the Mac LTX backend and Python paths.",
    )
    script = (
        (HERE / "encode.py")
        .read_text()
        .replace("JOBS64", base64.b64encode(prompt.encode()).decode())
    )
    result = subprocess.check_output(
        [
            "ssh",
            "-o",
            "BatchMode=yes",
            "-o",
            "ConnectTimeout=10",
            user + "@" + host,
            "cd " + shlex.quote(backend) + " && " + shlex.quote(python) + " -",
        ],
        input=script.encode(),
        stderr=subprocess.DEVNULL,
        timeout=180,
    )
    digest, encoded = result.splitlines()[-1].split()
    data = base64.b64decode(encoded, validate=True)
    require(sha(data) == digest.decode(), "Mac conditioning checksum mismatch.")
    target.write_bytes(data)
    return data


def payload(engine, directory, links=None):
    req = read(directory / "request.json")
    job = {"prompt": req["prompt"]}
    image = (directory / "reference.png").read_bytes()
    files = {"reference.png": image}

    def script(name):
        files[name] = (HERE / name).read_bytes().replace(b"\r\n", b"\n")

    script("run.sh")
    if engine == "longcat":
        require(
            req["version"] == "1.6" and sha(image) == req["reference"]["sha256"],
            "Incorrect LongCat image or model.",
        )
        files["speech.wav"] = (directory / "speech.wav").read_bytes()
        require(
            sha(files["speech.wav"]) == req["source"]["sha256"],
            "LongCat speech changed.",
        )
        for name in ("render.py", "lcdeps.sh", "getlc.py"):
            script(name)
    else:
        require(sha(image) == req["sourceKeyframeSha256"], "LTX image changed.")
        job["seed"] = req["seed"]
        for name in ("shots.py", "parts.py"):
            script(name)
        encoder = os.getenv("HEARTWORD_PACKET_ENCODER", "gpu")
        require(encoder in ("mac", "gpu"), "Unknown Packet text encoder.")
        if encoder == "mac":
            files["ctx.safetensors"] = conditioning(job["prompt"], directory)
        files["links"] = signed_models() if links is None else links
    files["job.json"] = json.dumps(job).encode()
    files["inputs.txt"] = "".join(
        sha(data) + "  " + name + "\n" for name, data in files.items()
    ).encode()
    return files


def find_owned(call, state):
    matches = [
        x for x in call("instances")["instances"] if x.get("name") == state["name"]
    ]
    require(len(matches) <= 1, "Ambiguous Packet ownership. Inspect the dashboard.")
    if not matches:
        return None
    item = matches[0]
    require(
        re.fullmatch(r"[a-zA-Z0-9-]+", item["id"])
        and state.get("instance", item["id"]) == item["id"],
        "Packet identity mismatch.",
    )
    return item


def watch(call, directory, state):
    # Match even if POST succeeded but its response never reached the caller.
    (directory / "armed").touch()
    while True:
        try:
            if (directory / "cancelled").exists():
                return
            lease = read(directory / "lease.json")
            if lease["name"] == state["name"] and lease.get("instance"):
                state["instance"] = lease["instance"]
            current = find_owned(call, state)
            if current:
                state["instance"] = current["id"]
                save(directory / "owner.json", state)
            expired = time.time() >= state["deadline"]
            if expired or (directory / "release").exists():
                if current and current["state"] not in ("terminating", "terminated"):
                    call("instances/" + current["id"], "DELETE")
                elif not current or current["state"] == "terminated":
                    if (directory / "owner.json").exists():
                        (directory / "removed").touch()
                        return
                    if expired:
                        return
        except Exception:
            pass  # A temporary network outage must not disarm shutdown.
        time.sleep(8)


class StartupTimeout(Hold):
    pass


def rent(call, state, directory):
    post = {
        "region_id": state["region"],
        "product_id": PRODUCTS[state["gpu"]],
        "name": state["name"],
    }
    emit("PHASE provisioning")
    try:
        reply = call("instances", "POST", post, state["id"])
    except HTTPError as error:
        if error.code in (400, 401, 402, 403, 404, 422, 429):
            (directory / "cancelled").touch()
        raise
    require(re.fullmatch("[a-zA-Z0-9-]+", reply["id"]), "Missing instance identity.")
    state["instance"] = reply["id"]
    save(directory / "lease.json", state)
    for _ in range(60):
        item = find_owned(call, state)
        if item:
            require(
                item["hourly_cents"] == state["hourlyCents"]
                and item["product_id"] == PRODUCTS[state["gpu"]],
                "Rental differs from the approved quote.",
            )
            if item["state"] == "running":
                try:
                    return call("instances/" + item["id"] + "/connection")
                except HTTPError as error:
                    if error.code not in (502, 503):
                        raise
        time.sleep(5)
    raise StartupTimeout("Packet startup timed out.")


def render(connection, state, directory, files, monitor=None):
    import paramiko

    emit("PHASE uploading")
    with paramiko.SSHClient() as client:
        # Each VM is new. Obtain the single-use SSH endpoint from Packet over TLS.
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        for attempt in range(6):
            try:
                client.connect(
                    connection["ip"],
                    port=int(connection["port"]),
                    username=connection["username"],
                    password=connection.get("password"),
                    pkey=connection.get("pkey"),
                    look_for_keys=False,
                    allow_agent=False,
                    timeout=20,
                    auth_timeout=20,
                    banner_timeout=20,
                )
                break
            except (TimeoutError, paramiko.ssh_exception.NoValidConnectionsError,
                    paramiko.AuthenticationException):
                if attempt == 5 or time.time() >= state["deadline"]:
                    raise
                time.sleep(5)
        client.get_transport().set_keepalive(30)
        state["hostKeySha256"] = sha(
            client.get_transport().get_remote_server_key().asbytes()
        )
        work = state["name"]
        with client.open_sftp() as ftp:
            ftp.get_channel().settimeout(90)
            ftp.mkdir(work, mode=0o700)
            ftp.chdir(work)
            for name, data in files.items():
                ftp.putfo(io.BytesIO(data), name)
            bootstrap = ""
            if state.get("provider") == "vast":
                bootstrap = ("export DEBIAN_FRONTEND=noninteractive && apt-get update -qq "
                             "&& apt-get install -y -qq python3 python3-pip python3-venv "
                             "curl ffmpeg libgl1 git && ")
            command = (
                "cd "
                + shlex.quote(work)
                + " && (" + bootstrap + "bash run.sh "
                + state["engine"]
                + ") >worker.log 2>&1"
            )
            _, stdout, _err = client.exec_command(command)
            emit("PHASE installing")
            if monitor is not None:
                monitor(ftp, stdout.channel)
                return
            rendering = False
            while not stdout.channel.exit_status_ready():
                require(
                    time.time() < state["deadline"],
                    "Packet session reached its time limit.",
                )
                if not rendering:
                    try:
                        with ftp.open("phase") as f:
                            rendering = f.read().strip() == b"rendering"
                    except FileNotFoundError:
                        pass
                    if rendering:
                        emit("PHASE rendering")
                time.sleep(4)
            require(
                stdout.channel.recv_exit_status() == 0,
                "Packet renderer failed. Check the retained phase and reconcile the rental.",
            )
            emit("PHASE downloading")
            with ftp.open("candidate.sha") as f:
                expected = f.read().decode().split()[0]
            tmp = directory / "candidate.part"
            ftp.get("candidate.mp4", str(tmp))
            require(
                sha(tmp.read_bytes()) == expected, "Packet transfer checksum mismatch."
            )
            tmp.rename(directory / "candidate.mp4")
            state["outputSha256"] = expected


def wait_removed(directory):
    for _ in range(60):
        if (directory / "removed").exists():
            break
        time.sleep(4)
    require(
        (directory / "removed").exists(),
        "Packet shutdown unconfirmed. Check instance status.",
    )


def arm(directory, command=None):
    command = command or [str(Path(__file__).resolve())]
    flags = (
        {
            "creationflags": subprocess.CREATE_NO_WINDOW
            | subprocess.CREATE_NEW_PROCESS_GROUP
        }
        if os.name == "nt"
        else {"start_new_session": True}
    )
    subprocess.Popen(
        [sys.executable, *command, "watch", str(directory)],
        stdin=subprocess.DEVNULL,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        **flags,
    )
    # A cold Windows watchdog may still be starting its credential helper
    # after ten seconds. Never provision until the guard confirms readiness.
    for _ in range(450 if os.name == "nt" else 100):
        if (directory / "armed").exists():
            break
        time.sleep(0.1)
    require((directory / "armed").exists(), "Packet shutdown guard failed to arm.")


def run(call, state, directory, job_id):
    require(
        re.fullmatch("[0-9a-f-]{36}", job_id) and directory.name == "packet-" + job_id,
        "Invalid request directory.",
    )
    state.update(id=job_id, name="hw-" + job_id.replace("-", "")[:20])
    receipt = directory / "packet.json"
    require(
        not any(
            (directory / x).exists()
            for x in ["lease.json", "packet.json", "candidate.mp4", "armed"]
        ),
        "Packet job already exists. Reconcile it before retrying.",
    )
    emit("PHASE preparing")
    files = payload(state["engine"], directory)
    if state["engine"] == "ltx":
        state["encoder"] = "mac" if "ctx.safetensors" in files else "gpu"
        state["modelRevision"] = REV
    state["requestSha256"] = sha((directory / "request.json").read_bytes())
    # The earlier balance is not a quote. Re-read after slow text conditioning.
    require(not call("instances")["instances"], "Packet account busy.")
    balance = call("wallet")["balance_cents"]
    require(balance >= state["limitCents"], "Insufficient Packet balance.")
    state.update(beforeCents=balance, started=time.time())
    # Leave at least ten minutes of headroom for teardown and API delays.
    state["deadline"] = (
        state["started"] + int(3600 * state["limitCents"] / state["hourlyCents"]) - 600
    )
    save(directory / "lease.json", state)
    arm(directory)
    try:
        emit("AUTHORIZE")
        if sys.stdin.readline().strip() != "GO" or time.time() >= state["deadline"]:
            (directory / "cancelled").touch()
            raise Hold("Submission was not authorized or expired.")
        connection = rent(call, state, directory)
        render(connection, state, directory, files)
    except Exception:
        # Wait for a known rental to disappear even if upload/render failed.
        # A lost POST response remains under the independent guard.
        (directory / "release").touch()
        if state.get("instance"):
            emit("PHASE releasing")
            wait_removed(directory)
        raise
    else:
        (directory / "release").touch()
        emit("PHASE releasing")
    wait_removed(directory)
    state.update(removed=True, finished=time.time())
    state["afterCents"] = call("wallet")["balance_cents"]
    state["costCents"] = balance - state["afterCents"]
    save(receipt, state)
    require(
        0 < state["costCents"] <= state["limitCents"],
        "Packet billing is uncertain. Reconcile the receipt.",
    )
    emit("PHASE verified")


@contextmanager
def exclusive_controller(path=None):
    # Hold an OS lock across both balance samples, released even on a crash.
    with open(path or Path(tempfile.gettempdir()) / "heartword-packet.lock", "a+b") as lock:
        lock.seek(0)
        try:
            if os.name == "nt":
                import msvcrt

                msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl

                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            raise Hold("Another Packet job is already in progress.")
        yield


def main():
    require(os.getenv("HEARTWORD_PACKET_ENABLED") == "1", "Packet disabled.")
    action = sys.argv[1]
    call = api(secret("packet"))
    if action == "watch":
        directory = Path(sys.argv[2])
        watch(call, directory, read(directory / "lease.json"))
        return
    import paramiko

    require(hasattr(paramiko, "SSHClient"), "Install Paramiko.")
    engine = sys.argv[2]
    limit = {"ltx": 75, "longcat": 150}[engine]
    state = options(call, engine, limit)
    if action == "check":
        if engine == "ltx":
            signed_models()
        return
    require(action == "run" and int(sys.argv[5]) == limit, "Invalid Packet allowance.")
    directory = Path(sys.argv[4]).resolve(strict=True)
    with exclusive_controller():
        run(call, state, directory, sys.argv[3])


if __name__ == "__main__":
    try:
        main()
    except Hold as error:
        emit("ERROR " + str(error))
        sys.exit(1)
    except HTTPError as error:
        emit(
            f"ERROR Provider returned HTTP {error.code}. Check access and instance status."
        )
        sys.exit(1)
    except Exception as error:
        # Third-party errors can include credentials or signed download URLs.
        emit(
            "ERROR Packet worker failed. "
            + type(error).__name__
            + ". Check the job directory and dashboard."
        )
        sys.exit(1)
