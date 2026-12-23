import concurrent.futures
import hashlib
import json
import time
import urllib.request
from pathlib import Path

files = []
for name, rev, dirs in [
    (
        "LongCat-Video",
        "03b55529b1d1d4045f5fbe14d65c8c6e8116b278",
        ["tokenizer", "text_encoder", "vae"],
    ),
    (
        "LongCat-Video-Avatar-1.6",
        "acfc628244201fc53fb6fe8a8903c5bac9bdf68f",
        [
            "base_model_int8",
            "loraA",
            "loraB",
            "scheduler",
            "vocal_separator",
            "whisper-large-v3",
        ],
    ),
]:
    repo = "meituan-longcat/" + name
    for x in json.load(
        urllib.request.urlopen(
            "https://huggingface.co/api/models/"
            + repo
            + "/revision/"
            + rev
            + "?blobs=true"
        )
    )["siblings"]:
        p = x["rfilename"]
        if p.split("/")[0] not in dirs + ["config.json", "model_index.json"]:
            continue
        if (
            p.startswith("whisper")
            and x["size"] > 100000000
            and not p.endswith("/model.safetensors")
        ):
            continue
        files.append(
            (
                Path(name) / p,
                "https://huggingface.co/" + repo + "/resolve/" + rev + "/" + p,
                x,
            )
        )
print(sum(x["size"] for p, u, x in files))


def get(item):
    p, u, x = item
    p.parent.mkdir(parents=True, exist_ok=True)
    if p.exists() and p.stat().st_size == x["size"]:
        return
    for i in range(4):
        try:
            h = hashlib.sha256()
            with (
                urllib.request.urlopen(u, timeout=120) as r,
                p.with_suffix(".temp" + p.suffix).open("wb") as f,
            ):
                while b := r.read(4194304):
                    f.write(b)
                    h.update(b)
            assert Path(f.name).stat().st_size == x["size"]
            if "lfs" in x:
                assert h.hexdigest() == x["lfs"]["sha256"]
            Path(f.name).rename(p)
            print(p)
            return
        except Exception as e:
            print(type(e).__name__, p)
            time.sleep(3)
    raise RuntimeError(p)


with concurrent.futures.ThreadPoolExecutor(6) as pool:
    list(pool.map(get, files))
print("DONE")
