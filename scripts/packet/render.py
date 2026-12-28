import json
import math
import os
import subprocess
import sys
import time
import wave
from pathlib import Path
import gc

t = time.monotonic()
os.environ.update(
    RANK="0",
    WORLD_SIZE="1",
    LOCAL_RANK="0",
    MASTER_ADDR="127.0.0.1",
    MASTER_PORT="29507",
    HF_HUB_OFFLINE="1",
    OMP_NUM_THREADS="4",
    TOKENIZERS_PARALLELISM="false",
)
if Path("batch.json").exists():
    from reuse import enable_reuse

    enable_reuse(Path("lc/run_demo_avatar_single_audio_to_video.py"))
sys.path.insert(0, "lc")
import run_demo_avatar_single_audio_to_video as demo
import torch


def save(v, *args, **kw):
    n, h, w, _ = v.shape
    print("frames", n, h, w, "time", time.monotonic() - t)
    assert n >= frames
    with subprocess.Popen(
        [
            "ffmpeg",
            "-y",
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
            speech,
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
            str(a.getframerate()),
            prefix + "candidate.mp4",
        ],
        stdin=subprocess.PIPE,
    ) as p:
        for frame in v[:frames]:
            p.stdin.write(frame.contiguous().cpu().numpy().tobytes())
        p.stdin.close()
        assert p.wait() == 0


demo.save_video_ffmpeg = save
run_one = None
if Path("batch.json").exists():
    from complete import take_prefixes

    prefixes = take_prefixes()
else:
    prefixes = [""]
for prefix in prefixes:
    speech = prefix + "speech.wav"
    with wave.open(speech) as a:
        frames = math.ceil(a.getnframes() * 25 / a.getframerate())

    json.dump(
        dict(
            prompt=json.load(open(prefix + "job.json"))["prompt"],
            cond_image=os.path.abspath(prefix + "reference.png"),
            cond_audio={"person1": os.path.abspath(speech)},
        ),
        open("input.json", "w"),
    )
    segments = 1 + max(0, math.ceil((frames - 93) / 80))
    print("INPUT", frames, segments)
    sys.argv = f"avatar --input_json input.json --checkpoint_dir LongCat-Video-Avatar-1.6 --stage_1 ai2v --resolution 720p --num_segments {segments} --use_int8 --use_distill --model_type avatar-v1.6 --lora_path loraB/lora.safetensors --mix_steps 4 --mix_alpha 1.0 --ref_img_index 10 --mask_frame_range 0".split()
    torch.manual_seed(71)
    with torch.inference_mode():
        if not prefix:
            demo.generate(demo._parse_args())
        else:
            if run_one is None:
                run_one = demo.generate(demo._parse_args())
            run_one(json.loads(Path("input.json").read_bytes()), segments)
            gc.collect()
            torch.cuda.empty_cache()
    if prefix:
        from complete import publish

        publish(prefix)
    print("DONE", time.monotonic() - t, torch.cuda.max_memory_allocated() / 2**30)

if torch.distributed.is_initialized():
    torch.distributed.destroy_process_group()
