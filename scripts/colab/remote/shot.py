"""Single-speaker LongCat 1.6 inside the isolated Colab runtime."""

import contextlib
import gc
import json
import math
import os
import random
import subprocess
import sys
import time
import traceback
import wave
from pathlib import Path

import numpy as np
import run_demo_avatar_single_audio_to_video as demo
import torch


def render(run_one=None):
    work = Path.cwd()
    (work / "audio_temp_file" / "vocals").mkdir(parents=True, exist_ok=True)
    model = work / "LongCat-Video-Avatar-1.6"
    with wave.open("speech.wav") as audio:
        rate, samples = audio.getframerate(), audio.getnframes()
    frames = math.ceil(samples * 25 / rate)
    count = 1 + max(0, math.ceil((frames - 93) / 80))
    output = work / "candidate.mp4"
    random.seed(71)
    np.random.seed(71)

    def save_video(tensor, *args, **kwargs):
        n, h, w, _ = tensor.shape
        if n < frames:
            raise RuntimeError("Short LongCat performance")
        cmd = [
            "ffmpeg",
            "-v",
            "error",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-s",
            f"{w}x{h}",
            "-r",
            "25",
            "-i",
            "-",
            "-i",
            str(work / "speech.wav"),
            "-c:v",
            "libx264",
            "-threads",
            "4",
            "-crf",
            "15",
            "-preset",
            "fast",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-movie_timescale",
            str(rate),
            str(output),
        ]
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as proc:
            for frame in tensor[:frames]:
                proc.stdin.write(frame.contiguous().cpu().numpy().tobytes())
            proc.stdin.close()
            if proc.wait():
                raise RuntimeError("LongCat encoding failed")

    demo.save_video_ffmpeg = save_video
    os.environ.update(
        RANK="0",
        WORLD_SIZE="1",
        LOCAL_RANK="0",
        MASTER_ADDR="127.0.0.1",
        MASTER_PORT="29507",
    )
    argv = sys.argv
    try:
        sys.argv = [
            "avatar",
            "--input_json",
            "input.json",
            "--checkpoint_dir",
            str(model),
            "--stage_1",
            "ai2v",
            "--resolution",
            "720p",
            "--num_segments",
            str(count),
            "--use_int8",
            "--use_distill",
            "--model_type",
            "avatar-v1.6",
            "--lora_path",
            "loraB/lora.safetensors",
            "--mix_steps",
            "4",
            "--mix_alpha",
            "1.0",
            "--ref_img_index",
            "10",
            "--mask_frame_range",
            "0",
        ]
        torch.manual_seed(71)
        with torch.inference_mode():
            if run_one is None:
                run_one = demo.generate(demo._parse_args())
            import hwstate

            hwstate.state = hwstate.audio = None
            print("HW model ready", os.getpid(), flush=True)
            run_one(json.loads(Path("input.json").read_text()), count)
            hwstate.state = hwstate.audio = None
            return run_one
    finally:
        sys.argv = argv


def serve():
    inbox = Path.cwd() / "next"
    run_one = None
    while True:
        with (
            open("render.log", "w", buffering=1) as stream,
            contextlib.redirect_stdout(stream),
            contextlib.redirect_stderr(stream),
        ):
            try:
                run_one = render(run_one)
                gc.collect()
                torch.cuda.empty_cache()
                print("HW rendered", flush=True)
            except Exception:
                traceback.print_exc()
                print("HW failed", flush=True)
                raise
        for _ in range(180):
            if inbox.exists():
                dest = Path(inbox.read_text())
                inbox.unlink()
                os.chdir(dest)
                break
            time.sleep(1)
        else:
            return


try:
    serve()
finally:
    if torch.distributed.is_initialized():
        torch.distributed.destroy_process_group()
