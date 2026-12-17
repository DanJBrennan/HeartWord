"""Build only the pinned worker and this reservation's approved media."""

import hashlib
import json
import tarfile
import textwrap
import zipfile
from pathlib import Path

REVISION = "58eb336edc5c8c63389838727e40b8c18434e54e"
ARCHIVE_SHA = "6692333b9a8a00059f86ec5d1bd5d19ea36248a30f76fba5c3a7586935889bb9"
DEMO = "run_demo_avatar_single_audio_to_video.py"
PIPE = "longcat_video/pipeline_longcat_video_avatar.py"
REMOTE = Path(__file__).with_name("remote")


def sha(data):
    return hashlib.sha256(data).hexdigest()


def sources(archive):
    if sha(archive.read_bytes()) != ARCHIVE_SHA:
        raise ValueError("Wrong LongCat archive")
    files = {}
    with tarfile.open(archive, "r:gz") as tar:
        for entry in tar:
            name = entry.name.removeprefix("LongCat-Video-" + REVISION + "/")
            if entry.isfile() and (
                name == DEMO
                or (name.startswith("longcat_video/") and name.endswith(".py"))
            ):
                files[name] = tar.extractfile(entry).read()
    # Bind the full audio features before slicing either segment. Preserve upstream
    # frame counts, the 1.6 LoRA schedule and the Euler scheduler's step index.
    demo = files[DEMO].decode().replace("global_seed = 42", "global_seed = 71")
    pos = demo.index("    center_indices = torch.arange")
    demo = (
        demo[:pos]
        + "    import hwstate\n    full_audio_emb = hwstate.bind(full_audio_emb)\n"
        + demo[pos:]
    )
    # Keep construction in generate, scope tensors and generator to one take.
    begin = demo.index("    os.makedirs(output_dir, exist_ok=True)")
    end = demo.index("def _parse_args", begin)
    files[DEMO] = (
        demo[:begin]
        + """    def run_one(input_data, num_segments):
        prompt = input_data['prompt']
        raw_speech_path = input_data['cond_audio']['person1']
"""
        + textwrap.indent(demo[begin:end], "    ")
        + """
    return run_one

"""
        + demo[end:]
    ).encode()
    code = files[PIPE].decode()
    i = code.index("        with tqdm(", code.index("    def generate_ai2v("))
    j = code.index("                if self.interrupt:", i)
    k = code.index("                # call the callback", j)
    args = "self, latents, timesteps, generator, prompt_embeds, prompt_attention_mask"
    code = (
        code[:i]
        + f"        import hwstate\n        start_at = hwstate.restore({args})\n"
        + code[i:j]
        + """                if i < start_at:
                    progress_bar.update()
                    continue
                print("HW first", i + 1, flush=True)
"""
        + code[j:k]
        + "                hwstate.end(i, "
        + args
        + ")\n"
        + code[k:]
    )
    loop = "            for i, t in enumerate(timesteps):"
    idx = code.index(loop, code.index("    def generate_avc(")) + len(loop)
    files[PIPE] = (
        code[:idx]
        + '\n                print("HW continuation",i+1,flush=True)'
        + code[idx:]
    ).encode()
    for name in (
        "fetch.py",
        "setup_model.py",
        "req.txt",
        "launch.py",
        "hwstate.py",
        "shot.py",
    ):
        files[name] = (REMOTE / name).read_bytes()
    for name, data in files.items():
        if name.endswith(".py"):
            compile(data, name, "exec")
    return files


def bundle(archive, job, work):
    files = sources(archive)
    req = json.loads((job / "request.json").read_text(encoding="utf8"))
    for name, key in [("reference.png", "reference"), ("speech.wav", "source")]:
        files[name] = (job / name).read_bytes()
        if sha(files[name]) != req[key]["sha256"]:
            raise ValueError("Changed input")
    files["input.json"] = json.dumps(
        dict(
            prompt=req["prompt"],
            cond_image="reference.png",
            cond_audio=dict(person1="speech.wav"),
        )
    ).encode()
    files["check.json"] = json.dumps(
        {k: sha(v) for k, v in files.items()}, sort_keys=True
    ).encode()
    with zipfile.ZipFile(work / "job.zip", "x", zipfile.ZIP_DEFLATED) as z:
        for k, v in files.items():
            z.writestr(k, v)
