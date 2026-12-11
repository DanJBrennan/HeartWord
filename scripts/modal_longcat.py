"""Run one private LongCat speaking shot in an ephemeral Modal app."""

import argparse
from datetime import datetime, timedelta, timezone
from decimal import Decimal, ROUND_CEILING
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import time

import modal

MODEL_VOLUME = "heartword-longcat-avatar15-weights"
GPU_RATES = {"A100-80GB": "gpu_hour_cost_a100_80gb", "H100": "gpu_hour_cost_h100"}
CPU = 4
MEMORY_MIB = 57344
TIMEOUT = 900
STARTUP_TIMEOUT = 120
ROOT = Path("/weights")
EXAMPLE = "/opt/longcat_avatar.py"

app = modal.App("heartword-longcat")
weights = modal.Volume.from_name(MODEL_VOLUME)
image = (
    modal.Image.from_registry(
        "vllm/vllm-omni:v0.34.0@sha256:29d77930a3664fd626c3def37ed2f296be71a1d2b8676ac5421e2f78a3f4805a"
    )
    .run_commands(
        "uv pip install --python $(command -v python3) --no-cache 'vllm-omni[longcat-video-avatar]==0.34.0'",
        "curl -fsSL https://raw.githubusercontent.com/vllm-project/vllm-omni/v0.34.0/examples/offline_inference/longcat_video/end2end.py -o /opt/longcat_avatar.py",
        "command -v ffmpeg || (apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*)",
    )
    .env({"PYTHONUNBUFFERED": "1", "HF_HUB_OFFLINE": "1", "TOKENIZERS_PARALLELISM": "false"})
)


def render(reference: bytes, speech: bytes, prompt: str, segments: str):
    import torch

    started = time.monotonic()
    if not (ROOT / "ready.json").is_file():
        raise RuntimeError("The Modal LongCat model cache is missing or incomplete.")
    with tempfile.TemporaryDirectory(prefix="heartword-longcat-") as temporary:
        work = Path(temporary)
        reference_path = work / "reference.png"
        speech_path = work / "speech.wav"
        output = work / "candidate.mp4"
        reference_path.write_bytes(reference)
        speech_path.write_bytes(speech)
        model = work / "LongCat-Video-Avatar-1.5"
        model.mkdir()
        # The upstream adapter mutates model metadata. We reuse only the cache's
        # weight directories and keep generated metadata in this container.
        for source in (ROOT / model.name).iterdir():
            if source.name == ".cache":
                continue
            if source.is_dir():
                (model / source.name).symlink_to(source, target_is_directory=True)
            else:
                shutil.copyfile(source, model / source.name)
        subprocess.run(
            [
                sys.executable, EXAMPLE, "--model", str(model),
                "--base-model-dir", str(ROOT / "LongCat-Video"),
                "--stage", "ai2v", "--image", str(reference_path), "--audio", str(speech_path),
                "--prompt", prompt, "--resolution", "480p", "--num-frames", "93",
                "--num-segments", segments, "--fps", "25", "--num-inference-steps", "8",
                "--use-int8", "--use-distill", "--build-components-on-gpu",
                "--seed", "42", "--output", str(output),
            ],
            check=True,
            timeout=TIMEOUT - 60,
        )
        return {
            "video": output.read_bytes(),
            "hardware": torch.cuda.get_device_name(0),
            "runtimeSeconds": round(time.monotonic() - started, 3),
        }


def gpu_function(gpu, name):
    return app.function(
        name=name, image=image, volumes={str(ROOT): weights}, gpu=gpu,
        cpu=(CPU, CPU), memory=(MEMORY_MIB, MEMORY_MIB),
        max_containers=1, timeout=TIMEOUT, startup_timeout=STARTUP_TIMEOUT,
        scaledown_window=2, retries=0,
    )(render)


FUNCTIONS = {
    "A100-80GB": gpu_function("A100-80GB", "render_a100"),
    "H100": gpu_function("H100!", "render_h100"),
}


cache_app = modal.App("heartword-longcat-cache")
cache_weights = modal.Volume.from_name(MODEL_VOLUME, create_if_missing=True)
cache_image = modal.Image.debian_slim(python_version="3.12").uv_pip_install("huggingface_hub==1.9.2", "hf-xet")


@cache_app.function(image=cache_image, volumes={str(ROOT): cache_weights}, cpu=2, memory=4096, timeout=1200, retries=0)
def prepare_cache():
    from huggingface_hub import snapshot_download

    ready = ROOT / "ready.json"
    if ready.is_file():
        return
    models = (
        ("LongCat-Video-Avatar-1.5", "92016c71d5d318d0f5d84e4db30015a571484ab6", [
            "base_model_int8/*", "lora/dmd_lora.safetensors", "scheduler/*", "config.json", "model_index.json",
            "whisper-large-v3/config.json", "whisper-large-v3/generation_config.json",
            "whisper-large-v3/model.safetensors", "whisper-large-v3/preprocessor_config.json", "vocal_separator/*",
        ]),
        ("LongCat-Video", "03b55529b1d1d4045f5fbe14d65c8c6e8116b278", [
            "tokenizer/*", "text_encoder/*", "vae/*", "config.json", "model_index.json",
        ]),
    )
    for name, revision, patterns in models:
        snapshot_download(
            repo_id=f"meituan-longcat/{name}", revision=revision, allow_patterns=patterns,
            local_dir=ROOT / name, max_workers=4,
        )
        cache_weights.commit()
    ready.write_text(json.dumps({name: revision for name, revision, _ in models}), encoding="utf-8")
    cache_weights.commit()


def write_receipt(directory, receipt):
    temp = directory / "modal.tmp.json"
    temp.write_text(json.dumps(receipt, indent=2), encoding="utf-8")
    temp.replace(directory / "modal.json")


def app_usage(billing, app_id, start, gpu, seconds, gpu_hourly):
    start = start.replace(minute=0, second=0, microsecond=0)
    end = datetime.now(timezone.utc).replace(minute=0, second=0, microsecond=0) + timedelta(hours=1)
    earliest_gpu_cost = Decimal(str(max(0, seconds - 1))) * gpu_hourly / 3600
    previous = None
    for _ in range(8):
        time.sleep(10)
        rows = billing.report(start=start, end=end, resolution="h")
        totals = {}
        for row in rows:
            if row.object_id == app_id:
                for resource, cost in row.cost_by_resource.items():
                    totals[resource] = totals.get(resource, Decimal(0)) + Decimal(cost)
        if (
            totals.get(gpu, Decimal(0)) >= earliest_gpu_cost
            and {"CPU", "Memory"}.issubset(totals)
            and totals == previous
        ):
            return totals
        previous = totals
    raise RuntimeError("Modal has not finalized compute metering for this app; reconcile the retained render and app receipt.")


def finish_receipt(directory, receipt, billing, started, gpu_hourly):
    usage = app_usage(billing, receipt["appId"], started, receipt["gpu"], receipt["runtimeSeconds"], gpu_hourly)
    receipt.update(
        status="completed",
        meteredUsd=float(sum(usage.values())),
        resourcesUsd={resource: str(cost) for resource, cost in usage.items()},
    )
    write_receipt(directory, receipt)


def check_access(gpu):
    if not list(weights.read_file("ready.json")):
        raise RuntimeError("The workspace's LongCat model cache is missing or incomplete.")
    billing = modal.Workspace.from_context().billing
    hour = datetime.now(timezone.utc).replace(minute=0, second=0, microsecond=0)
    billing.report(start=hour, end=hour + timedelta(hours=1), resolution="h")
    rates = billing.rates()
    gpu_hourly = rates[GPU_RATES[gpu]]
    hourly = gpu_hourly + CPU * rates["cpu_hour_cost"] + MEMORY_MIB // 1024 * rates["mem_gib_hour_cost"]
    # An allowance beyond the configured startup and execution time includes
    # container shutdown and small result transfers.
    reservation = (hourly * (TIMEOUT + STARTUP_TIMEOUT + 60) / 3600 + Decimal("0.02")).quantize(
        Decimal("0.01"), rounding=ROUND_CEILING
    )
    return billing, gpu_hourly, reservation


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--gpu", choices=FUNCTIONS, default="H100")
    action = parser.add_mutually_exclusive_group()
    action.add_argument("--check", action="store_true")
    action.add_argument("--prepare-cache", action="store_true")
    parser.add_argument("--directory", type=Path)
    args = parser.parse_args()
    if args.prepare_cache:
        try:
            if list(weights.read_file("ready.json")):
                print("The LongCat model cache is ready.")
                return
        except (FileNotFoundError, modal.exception.NotFoundError):
            pass
        with modal.enable_output(), cache_app.run():
            prepare_cache.remote()
        return
    if args.check:
        _, _, reservation = check_access(args.gpu)
        print(json.dumps({"reservationUsd": float(reservation)}))
        return
    if args.directory is None:
        parser.error("--directory is required to render a speaking shot")
    directory = args.directory.resolve()
    request = json.loads((directory / "request.json").read_text(encoding="utf-8"))
    reference = (directory / "reference.png").read_bytes()
    speech = (directory / "speech.wav").read_bytes()
    billing = modal.Workspace.from_context().billing
    gpu_hourly = billing.rates()[GPU_RATES[args.gpu]]
    started = datetime.now(timezone.utc)
    receipt = {"gpu": args.gpu, "status": "opening_app"}
    write_receipt(directory, receipt)
    try:
        with app.run():
            receipt.update(appId=app.app_id, status="submitting")
            write_receipt(directory, receipt)
            call = FUNCTIONS[args.gpu].spawn(reference, speech, request["prompt"], request["segments"])
            receipt.update(callId=call.object_id, status="submitted")
            write_receipt(directory, receipt)
            result = call.get(timeout=TIMEOUT + STARTUP_TIMEOUT + 60)
            with (directory / "candidate.mp4").open("xb") as video:
                video.write(result.pop("video"))
            receipt.update(result, status="awaiting_metering")
            write_receipt(directory, receipt)
        finish_receipt(directory, receipt, billing, started, gpu_hourly)
    except Exception as error:
        receipt.update(status="reconcile", errorType=type(error).__name__)
        write_receipt(directory, receipt)
        raise


if __name__ == "__main__":
    main()
