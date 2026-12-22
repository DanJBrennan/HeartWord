import base64
import hashlib
import json
import logging
import sys
from pathlib import Path

import torch
from runtime_config.ltx_api_text_encoder_ids import (
    LTX_2_5_API_PROMPT_EMBEDDING_MODEL as spec,
)
from safetensors.torch import save
from services.http_client.http_client_impl import HTTPClientImpl
from services.text_encoder.ltx_text_encoder import LTXTextEncoder

logging.disable(logging.CRITICAL)
settings = json.loads(
    (Path.home() / "Library/Application Support/LTXDesktop/settings.json").read_text()
)
assert settings.get("prompt_enhancer_enabled_i2v", False) is False
encoder = LTXTextEncoder(torch.device("cpu"), HTTPClientImpl(), "https://api.ltx.video")


def encode():
    p = base64.b64decode("JOBS64").decode()
    out = encoder.encode_via_api(
        prompt=p,
        api_key=settings["ltx_api_key"],
        checkpoint_path="",
        enhance_prompt=False,
        api_model=spec,
    )
    if out is None:
        sys.exit("Hosted embedding unavailable")
    tensors = {"video": out.video_context, "audio": out.audio_context}
    for v in tensors.values():
        assert v.ndim == 3 and v.dtype == torch.bfloat16 and torch.isfinite(v).all()
    sig = hashlib.sha256(p.encode()).hexdigest()
    data = save(tensors, metadata=dict(spec, prompt_sha256=sig))

    print(hashlib.sha256(data).hexdigest(), base64.b64encode(data).decode(), flush=True)


encode()
