import concurrent.futures
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

start = time.monotonic()


def log(*a):
    print(round(time.monotonic() - start, 1), *a, flush=True)


def run(*args):
    subprocess.run(args, check=True)


def check():
    for filename, digest in json.loads(Path("check.json").read_text()).items():
        assert hashlib.sha256(Path(filename).read_bytes()).hexdigest() == digest


check()
run("nvidia-smi", "--query-gpu=name,memory.total,driver_version", "--format=csv")
log("Space GB", shutil.disk_usage(".").free / 1e9)
if not shutil.which("uv"):
    run(sys.executable, "-m", "pip", "install", "-q", "uv")
py = "/content/hwenv/bin/python"
if not Path(py).exists():
    run("uv", "venv", "--python", "3.11", "/content/hwenv")


def install(*pkgs):
    run("uv", "pip", "install", "--python", py, *pkgs)


def packages():
    install(*Path("req.txt").read_text().split())
    wheel = "flash_attn-2.8.3+cu12torch2.8cxx11abiTRUE-cp311-cp311-linux_x86_64.whl"
    run(
        "curl",
        "-fsSL",
        "--retry",
        "2",
        "https://github.com/Dao-AILab/flash-attention/releases/download/v2.8.3/"
        + wheel.replace("+", "%2B"),
        "-o",
        wheel,
    )
    install("--no-deps", wheel)
    run(py, "-c", "import torch,flash_attn;print(flash_attn.__version__)")
    log("packages ready")


def weights():
    run(sys.executable, "fetch.py")
    log("weights ready")


with concurrent.futures.ThreadPoolExecutor(2) as pool:
    jobs = [pool.submit(x) for x in (packages, weights)]
    for job in jobs:
        job.result()
log("starting model")
os.environ.update(
    RANK="0",
    LOCAL_RANK="0",
    WORLD_SIZE="1",
    MASTER_ADDR="127.0.0.1",
    MASTER_PORT="29507",
    OMP_NUM_THREADS="4",
    HF_HUB_OFFLINE="1",
    TOKENIZERS_PARALLELISM="false",
)
run(py, "-u", "shot.py")
log("complete")
