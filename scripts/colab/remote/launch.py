import hashlib
import json
import re
import subprocess
import sys
import time
import traceback
from pathlib import Path

root = Path(sys.argv[1])


def publish(status, **kw):
    t = root / "report.tmp"
    t.write_text(json.dumps(dict(status=status, **kw)))
    t.replace(root / "report.json")


def pack(name):
    data = Path(name).read_bytes()
    parts = [data[i : i + 3000000] for i in range(0, len(data), 3000000)]
    for i, x in enumerate(parts):
        (root / f"part{i}.bin").write_bytes(x)
    return dict(sha=hashlib.sha256(data).hexdigest(), count=len(parts), size=len(data))


try:
    if (root / "resume.json").exists():
        a = json.loads((root / "resume.json").read_text())
        data = b"".join((root / f"part{i}.bin").read_bytes() for i in range(a["count"]))
        assert hashlib.sha256(data).hexdigest() == a["sha"]
        Path("resume.pt").write_bytes(data)
    proc = None
    if len(sys.argv) > 2:
        inbox = Path("/content/hw/next")
        inbox.with_suffix(".tmp").write_text(str(Path.cwd()))
        inbox.with_suffix(".tmp").replace(inbox)
        Path("run.log").touch()
    else:
        with open("run.log", "wb") as fp:
            proc = subprocess.Popen(
                [sys.executable, "-u", "setup_model.py"],
                stdout=fp,
                stderr=subprocess.STDOUT,
            )
    info = {}
    while True:
        code = proc.poll() if proc else None
        lines = Path("run.log").read_text(errors="ignore").splitlines()
        if Path("render.log").exists():
            lines.extend(Path("render.log").read_text(errors="ignore").splitlines())
        events = [
            x[x.index("HW ") :][:90]
            for x in lines
            if "HW " in x
            and re.search(
                r"HW (first|restored|finished|block|continuation|checkpoint|model ready|rendered|failed)",
                x,
            )
        ]
        stages = [
            x[:64]
            for x in lines
            if re.match(
                r"^[0-9.]+ (Space GB|packages ready|weights ready|starting model|complete)",
                x,
            )
        ]
        if code is not None or "HW rendered" in events or "HW failed" in events:
            if "HW rendered" in events:
                publish("output", events=events, stages=stages, **pack("candidate.mp4"))
            else:
                (root / "failure.txt").write_text("\n".join(lines[-55:]))
                publish("failed", events=events, stages=stages)
            break
        if "HW checkpoint ready" in events and not info:
            info = pack("state.pt")
        if info and (root / "ack.bin").exists() and not Path("ack").exists():
            Path("ack").touch()
        publish(
            "checkpoint" if info else "running", events=events, stages=stages, **info
        )
        time.sleep(1)
except Exception:
    (root / "failure.txt").write_text(traceback.format_exc())
    publish("failed")
