import json
import time
from pathlib import Path

import torch
from ltx_core.model.video_vae import AUTO_TILING, get_video_chunks_number
from ltx_pipelines.distilled import DistilledPipeline
from ltx_pipelines.utils.args import ImageConditioningInput
from ltx_pipelines.utils.media_io import encode_video
from ltx_pipelines.utils.model_paths import ModelPaths
from PIL import Image


def component(name):
    return str(next(Path("model").glob("*" + name + "*.safetensors")).resolve())


paths = ModelPaths.from_split(
    transformer_path=component("distilled"),
    text_encoder_path=component("gemma4"),
    video_vae_path=component("video-vae-conv"),
    audio_vae_path=component("audio-vae"),
    duration_head_path=component("duration-head"),
)
t = time.monotonic()
pipe = DistilledPipeline(
    model_paths=paths,
    spatial_upsampler_path=component("spatial-upscaler"),
    loras=[],
    device=torch.device("cuda"),
    quantization=None,
)
print("LOAD", time.monotonic() - t, "ancestral", pipe.use_ancestral_sampler)
import hashlib

from ltx_core.text_encoders.gemma.embeddings_processor import EmbeddingsProcessorOutput
from safetensors import safe_open


def hosted(prompts, **kwargs):
    assert len(prompts) == 1 and not kwargs.get("enhance_first_prompt")
    with safe_open(prefix + "ctx.safetensors", framework="pt", device="cuda:0") as f:
        assert (
            f.metadata()["prompt_sha256"]
            == hashlib.sha256(prompts[0].encode()).hexdigest()
        )
        v, a = f.get_tensor("video"), f.get_tensor("audio")
        assert v.shape[:2] == a.shape[:2] and v.shape[-1] == 4096
        print("HOSTED", v.shape, a.shape)
        return [
            EmbeddingsProcessorOutput(
                video_encoding=v,
                audio_encoding=a,
                attention_mask=torch.ones(1, v.shape[1], device=v.device),
            )
        ]


if Path("ctx.safetensors").is_file() or Path("0-ctx.safetensors").is_file():
    pipe.prompt_encoder = hosted

if Path("batch.json").exists():
    from complete import take_prefixes

    prefixes = take_prefixes()
else:
    prefixes = [""]
for prefix in prefixes:
    with torch.inference_mode():
        job = json.load(open(prefix + "job.json"))
        n = 193
        im = Image.open(prefix + "reference.png").convert("RGB")
        w, h = 1280, 704
        a, b = im.size
        nw, nh = (int(a * (h / b)), h) if a / b > w / h else (w, int(b * (w / a)))
        x, y = (nw - w) // 2, (nh - h) // 2
        im.resize((nw, nh), Image.Resampling.LANCZOS).crop((x, y, x + w, y + h)).save(
            "input.png"
        )
        video, audio, num, tiling = pipe(
            prompt=job["prompt"],
            seed=job["seed"],
            height=h,
            width=w,
            num_frames=n,
            frame_rate=24.0,
            images=[ImageConditioningInput("input.png", 0, 1.0)],
            tiling_config=AUTO_TILING,
        )
        assert num == n
        print("TILING", tiling)
        encode_video(
            video=video,
            audio=audio,
            fps=24,
            output_path=prefix + "candidate.mp4",
            video_chunks_number=get_video_chunks_number(num, tiling),
        )
        torch.cuda.synchronize()
        print("TOTAL", time.monotonic() - t, torch.cuda.max_memory_allocated() / 2**30)
        del video, audio
    if prefix:
        from complete import publish

        publish(prefix)
