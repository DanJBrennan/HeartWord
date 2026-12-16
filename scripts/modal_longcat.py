"""Run one private LongCat speaking shot in an ephemeral Modal app."""

import argparse
from datetime import datetime, timedelta, timezone
from hashlib import sha256
from decimal import Decimal, ROUND_CEILING
import json
from pathlib import Path
import os
import math
import wave
import shutil
import subprocess
import sys
import tempfile
import time

import modal

MODEL_VOLUME = "heartword-longcat-avatar15-weights"
GPU_RATES = {"A100-80GB": "gpu_hour_cost_a100_80gb", "H100": "gpu_hour_cost_h100"}
CPU = 4
MEMORY_MIB = 98304
TIMEOUT = 1100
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
                "--prompt", prompt, "--resolution", "720p", "--num-frames", "93",
                "--num-segments", segments, "--fps", "25", "--num-inference-steps", "8",
                "--use-int8", "--use-distill", "--build-components-on-gpu",
                "--seed", "71", "--output", str(output),
            ],
            check=True,
            timeout=TIMEOUT - 60,
        )
        # Use the approved audio clock even when vLLM muxes a rounded duration.
        with wave.open(str(speech_path)) as audio:
            rate = audio.getframerate()
        aligned = work / "aligned.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-i", str(output), "-i", str(speech_path),
                        "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac",
                        "-movie_timescale", str(rate), str(aligned)], check=True)
        return {
            "video": aligned.read_bytes(),
            "hardware": torch.cuda.get_device_name(0),
            "runtimeSeconds": round(time.monotonic() - started, 3),
        }


def gpu_function(gpu, name):
    return app.function(
        name=name, image=image, volumes={str(ROOT): weights.with_mount_options(read_only=True)}, gpu=gpu,
        cpu=(CPU, CPU), memory=(MEMORY_MIB, MEMORY_MIB),
        max_containers=1, timeout=TIMEOUT, startup_timeout=STARTUP_TIMEOUT,
        scaledown_window=2, retries=0,
    )(render)


FUNCTIONS = {
    "A100-80GB": gpu_function("A100-80GB", "render_a100"),
    "H100": gpu_function("H100!", "render_h100"),
}


image16 = (modal.Image.debian_slim(python_version="3.11")
 .apt_install("ffmpeg","libgl1","libglib2.0-0","libsndfile1","curl")
 .uv_pip_install("torch==2.6.0","torchvision==0.21.0","torchaudio==2.6.0","numpy==1.26.4")
 .uv_pip_install("numpy==1.26.4","transformers==4.41.0","diffusers==0.35.1","huggingface-hub==0.35.3","accelerate==1.10.1","einops==0.8.0","ftfy","psutil","av==12.0.0","opencv-python==4.9.0.80","imageio","imageio-ffmpeg","librosa==0.11.0","audio-separator==0.30.2","pyloudnorm","onnx==1.18.0","onnxruntime==1.20.1","loguru","sentencepiece","protobuf<6","torch==2.6.0","torchaudio==2.6.0","torchvision==0.21.0","setuptools<81")
 .run_commands("curl -fsSL --retry 2 'https://github.com/Dao-AILab/flash-attention/releases/download/v2.7.4.post1/flash_attn-2.7.4.post1%2Bcu12torch2.6cxx11abiFALSE-cp311-cp311-linux_x86_64.whl' -o /tmp/flash_attn-2.7.4.post1+cu12torch2.6cxx11abiFALSE-cp311-cp311-linux_x86_64.whl && pip install --no-deps /tmp/flash_attn-*.whl")
 .env({"HF_HUB_OFFLINE":"1","PYTHONUNBUFFERED":"1","OMP_NUM_THREADS":"4","TOKENIZERS_PARALLELISM":"false","PYTHONPATH":"/opt/lc"})

 .run_commands(
    "mkdir -p /opt/lc && curl -fsSL --retry 3 https://codeload.github.com/meituan-longcat/LongCat-Video/tar.gz/58eb336edc5c8c63389838727e40b8c18434e54e | tar xz -C /opt/lc --strip-components=1",
    "cd /opt/lc && sed -i 's/global_seed = 42/global_seed = 71/' run_demo_avatar_single_audio_to_video.py && grep -q 'global_seed = 71' run_demo_avatar_single_audio_to_video.py",
 )
)
REV16 = "acfc628244201fc53fb6fe8a8903c5bac9bdf68f"
VOLUME16 = "heartword-longcat-avatar16-weights"
weights16 = modal.Volume.from_name(VOLUME16)
app16 = modal.App("heartword-longcat16")


def render16(reference: bytes, speech: bytes, prompt: str, segments: str):
    import os
    import torch
    import run_demo_avatar_single_audio_to_video as demo

    started = time.monotonic()
    original = Path.cwd()
    with tempfile.TemporaryDirectory() as td:
        work = Path(td)
        model = work / "LongCat-Video-Avatar-1.6"
        model.mkdir()
        (work / "LongCat-Video").symlink_to(ROOT / "LongCat-Video")
        for src in (Path("/avatar") / model.name).iterdir():
            if src.name == "vocal_separator":
                shutil.copytree(src, model / src.name)
            elif src.name != ".cache":
                (model / src.name).symlink_to(src)
        (work / "reference.png").write_bytes(reference)
        (work / "speech.wav").write_bytes(speech)
        with wave.open(str(work / "speech.wav")) as audio:
            rate, samples = audio.getframerate(), audio.getnframes()
        frames = math.ceil(samples * 25 / rate)
        count = 1 + max(0, math.ceil((frames - 93) / 80))
        (work / "input.json").write_text(json.dumps({
            "prompt": prompt, "cond_image": str(work / "reference.png"),
            "cond_audio": {"person1": str(work / "speech.wav")},
        }))
        output = work / "candidate.mp4"

        # Keep the exact approved WAV clock, including the last fractional frame.
        def save_video(tensor, *args, **kwargs):
            n, h, w, _ = tensor.shape
            if n < frames:
                raise RuntimeError("Short LongCat performance")
            cmd = ["ffmpeg", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                   "-s", f"{w}x{h}", "-r", "25", "-i", "-", "-i", str(work / "speech.wav"),
                   "-c:v", "libx264", "-threads", "4", "-crf", "15", "-preset", "fast",
                   "-pix_fmt", "yuv420p", "-c:a", "aac", "-movie_timescale", str(rate), str(output)]
            with subprocess.Popen(cmd, stdin=subprocess.PIPE) as proc:
                for frame in tensor[:frames]:
                    proc.stdin.write(frame.contiguous().cpu().numpy().tobytes())
                proc.stdin.close()
                if proc.wait():
                    raise RuntimeError("LongCat encoding failed")

        demo.save_video_ffmpeg = save_video
        os.environ.update(RANK="0", WORLD_SIZE="1", LOCAL_RANK="0", MASTER_ADDR="127.0.0.1", MASTER_PORT="29507")
        argv = sys.argv
        try:
            os.chdir(work)
            sys.argv = ["avatar", "--input_json", "input.json", "--checkpoint_dir", str(model),
                        "--stage_1", "ai2v", "--resolution", "720p", "--num_segments", str(count),
                        "--use_int8", "--use_distill", "--model_type", "avatar-v1.6",
                        "--lora_path", "loraB/lora.safetensors", "--mix_steps", "4", "--mix_alpha", "1.0",
                        "--ref_img_index", "10", "--mask_frame_range", "0"]
            torch.manual_seed(71)
            with torch.inference_mode():
                demo.generate(demo._parse_args())
        finally:
            os.chdir(original)
            sys.argv = argv
            if torch.distributed.is_initialized():
                torch.distributed.destroy_process_group()
        return dict(video=output.read_bytes(), hardware=torch.cuda.get_device_name(0),
                    runtimeSeconds=round(time.monotonic() - started, 3))


def function16(gpu):
    return app16.function(
        name="render16_" + gpu.split("-")[0], image=image16,
        volumes={str(ROOT): weights.with_mount_options(read_only=True),
                 "/avatar": weights16.with_mount_options(read_only=True)},
        gpu="H100!" if gpu == "H100" else gpu, cpu=(CPU, CPU), memory=(MEMORY_MIB, MEMORY_MIB),
        max_containers=1, timeout=TIMEOUT, startup_timeout=STARTUP_TIMEOUT, scaledown_window=2, retries=0,
    )(render16)


FUNCTIONS16 = {gpu: function16(gpu) for gpu in FUNCTIONS}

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


cache16_app = modal.App("heartword-longcat16-cache")
cache16_weights = modal.Volume.from_name(VOLUME16, create_if_missing=True)


@cache16_app.function(image=cache_image, volumes={"/avatar": cache16_weights},
                      cpu=2, memory=4096, timeout=1200, retries=0)
def prepare_cache16():
    from huggingface_hub import snapshot_download

    dest = Path("/avatar/LongCat-Video-Avatar-1.6")
    snapshot_download(repo_id="meituan-longcat/LongCat-Video-Avatar-1.6", revision=REV16,
                      local_dir=dest, max_workers=3, allow_patterns=[
                          "base_model_int8/*", "loraA/*", "loraB/*", "scheduler/*",
                          "config.json", "model_index.json", "whisper-large-v3/*", "vocal_separator/*"])
    if len(list((dest / "base_model_int8").glob("*.safetensors"))) != 4:
        raise RuntimeError("Incomplete LongCat 1.6 cache")
    for name in ["loraA/lora.safetensors","loraB/lora.safetensors","whisper-large-v3/model.safetensors"]:
        if (dest / name).stat().st_size < 1000000:
            raise RuntimeError("Incomplete model " + name)
    (dest.parent / "ready.json").write_text(json.dumps({"revision":REV16}))
    cache16_weights.commit()


def write_receipt(directory, receipt):
    temp = directory / "modal.tmp.json"
    temp.write_text(json.dumps(receipt, indent=2), encoding="utf-8")
    temp.replace(directory / "modal.json")


def choose_version(wanted):
    # Only missing weights can trigger automatic fallback. A paid or uncertain
    # request is always reconciled before any further GPU submission.
    if wanted != "1.5":
        try:
            ready = json.loads(b"".join(weights16.read_file("ready.json")))
            if ready.get("revision") == REV16:
                return "1.6"
        except (FileNotFoundError, modal.exception.NotFoundError):
            pass
        if wanted == "1.6":
            raise RuntimeError("Missing pinned LongCat 1.6 cache")
    return "1.5"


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
    parser.add_argument("--version", choices=["auto", "1.6", "1.5"], default="auto")
    action = parser.add_mutually_exclusive_group()
    action.add_argument("--check", action="store_true")
    action.add_argument("--prepare-cache", action="store_true")
    parser.add_argument("--directory", type=Path)
    args = parser.parse_args()
    if os.getenv("VITEST"):
        raise RuntimeError("Production Modal calls are disabled during the test suite")
    if args.prepare_cache:
        try:
            base_ready = bool(list(weights.read_file("ready.json")))
        except (FileNotFoundError, modal.exception.NotFoundError):
            base_ready = False
        if not base_ready:
            with modal.enable_output(), cache_app.run():
                prepare_cache.remote()
        if args.version != "1.5" and choose_version("auto") != "1.6":
            with modal.enable_output(), cache16_app.run():
                prepare_cache16.remote()
        return
    if args.check:
        _, _, reservation = check_access(args.gpu)
        print(json.dumps({"reservationUsd": float(reservation), "version": choose_version(args.version)}))
        return
    if args.directory is None:
        parser.error("--directory is required to render a speaking shot")
    directory = args.directory.resolve()
    request = json.loads((directory / "request.json").read_text(encoding="utf-8"))
    reference = (directory / "reference.png").read_bytes()
    speech = (directory / "speech.wav").read_bytes()
    version = choose_version(args.version)
    if request.get("version") != version:
        raise RuntimeError("LongCat version changed since preflight")
    selected_app, functions = (app16, FUNCTIONS16) if version == "1.6" else (app, FUNCTIONS)
    receipt = {
        "version": version,
        "gpu": args.gpu, "status": "opening_app",
        "startedAt": datetime.now(timezone.utc).isoformat(),
    }
    write_receipt(directory, receipt)
    try:
        with selected_app.run():
            receipt.update(appId=selected_app.app_id, status="submitting")
            write_receipt(directory, receipt)
            call = functions[args.gpu].spawn(reference, speech, request["prompt"], request["segments"])
            receipt.update(callId=call.object_id, status="submitted")
            write_receipt(directory, receipt)
            result = call.get(timeout=TIMEOUT + STARTUP_TIMEOUT + 60)
            data = result.pop("video")
            output = directory / "candidate.mp4"
            temporary = directory / "candidate.tmp.mp4"
            if output.exists():
                raise FileExistsError(output)
            with temporary.open("xb") as video:
                video.write(data)
            temporary.rename(output)
            receipt.update(
                result, status="awaiting_metering", outputSha256=sha256(data).hexdigest(),
                renderedAt=datetime.now(timezone.utc).isoformat(),
            )
            write_receipt(directory, receipt)
    except Exception as error:
        receipt.update(status="reconcile", errorType=type(error).__name__)
        write_receipt(directory, receipt)
        raise


if __name__ == "__main__":
    main()
