import os

os.environ.update(HF_HUB_DISABLE_PROGRESS_BARS="1", HF_HUB_DOWNLOAD_TIMEOUT="120")
from huggingface_hub import snapshot_download

for name, rev, patterns in [
    (
        "LongCat-Video",
        "03b55529b1d1d4045f5fbe14d65c8c6e8116b278",
        ["tokenizer/*", "text_encoder/*", "vae/*", "scheduler/*"],
    ),
    (
        "LongCat-Video-Avatar-1.6",
        "acfc628244201fc53fb6fe8a8903c5bac9bdf68f",
        [
            "base_model_int8/*",
            "loraA/*",
            "loraB/*",
            "scheduler/*",
            "config.json",
            "model_index.json",
            "whisper-large-v3/config.json",
            "whisper-large-v3/generation_config.json",
            "whisper-large-v3/model.safetensors",
            "whisper-large-v3/preprocessor_config.json",
            "vocal_separator/*",
        ],
    ),
]:
    print("Fetching", name, flush=True)
    snapshot_download(
        "meituan-longcat/" + name,
        revision=rev,
        allow_patterns=patterns,
        local_dir=name,
        max_workers=4,
    )
