"""Opt-in, metered biography narration. Only the public paragraph is sent."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import urllib.error
import urllib.request

API = "https://api.elevenlabs.io/v1"
MODEL = "eleven_multilingual_v2"
VOICE = "Xb7hH8MSUJpSbSDYk0k2"  # Alice, stock educator
SETTINGS = {"stability": 0.65, "similarity_boost": 0.75, "speed": 0.95}


def path_for(locale, text):
    digest = hashlib.sha256(text.encode("utf8")).hexdigest()[:24]
    return f"narration/{locale}-{digest}.mp3"


def clips(manifest):
    result = {}
    for entry in manifest.values():
        locale = entry["locale"]
        if locale not in ("en", "id"):
            raise ValueError(locale)
        for row in entry["cast"].values():
            text = row["profile"][locale]
            result[path_for(locale,text)] = (locale,text)
    return result


def request(route, data=None):
    req = urllib.request.Request(API + route, headers={
        "xi-api-key": os.environ["ELEVENLABS_API_KEY"],
        "Content-Type": "application/json",
    }, data=json.dumps(data).encode() if data else None)
    try:
        return urllib.request.urlopen(req, timeout=75)
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"ElevenLabs HTTP {exc.code}: {exc.read()[:320]}") from exc


def balance():
    with request("/user/subscription") as response:
        info = json.load(response)
    return info["character_count"], info["character_limit"]


def narrate(private, site, cap, count=None):
    manifest = json.loads((private/"provenance.json").read_text("utf8"))
    missing = [(key,locale,text) for key,(locale,text) in clips(manifest).items()
               if not (site/key).is_file()]
    missing.sort(key=lambda item: len(item[2]))
    if count:
        missing = [item for lang in ("en","id") for item in
                   [clip for clip in missing if clip[1]==lang][:count]]
    estimate = sum(len(text) for _,_,text in missing)
    print(f"{len(missing)} missing clips, {estimate} characters", flush=True)
    if not missing or not cap:
        return
    ledger = private/"speech-usage.jsonl"
    prior = [json.loads(line) for line in ledger.read_text().splitlines()] if ledger.exists() else []
    reserved = sum(row["reserved"] for row in prior)
    start, limit = balance()
    if estimate > min(cap-reserved, limit-start):
        raise ValueError("Insufficient authorized or included credits")
    (site/"narration").mkdir(exist_ok=True)
    for index,(key,locale,text) in enumerate(missing):
        if index and index % 10 == 0:
            used,limit = balance()
            if used-start > reserved or used + estimate > limit:
                raise ValueError("Recheck usage before continuing")
        if reserved + len(text) > cap:
            raise ValueError("Credit cap reached")
        stamp = dict(file=key, reserved=len(text), model=MODEL, voice=VOICE, settings=SETTINGS)
        with ledger.open("a") as log:
            log.write(json.dumps(stamp)+"\n")
        reserved += len(text)
        payload = dict(text=text, model_id=MODEL, language_code=locale, voice_settings=SETTINGS)
        with request(f"/text-to-speech/{VOICE}?output_format=mp3_44100_128",payload) as response:
            raw = response.read()
            charge = int(response.headers.get("character-cost", len(text)))
        original = private/Path(key).name
        original.write_bytes(raw)
        if charge > len(text):
            raise ValueError("Unexpected charge, check account before proceeding")
        tmp = original.with_suffix(".web.mp3")
        subprocess.run(["ffmpeg","-loglevel","error","-xerror","-y","-i",str(original),
                        "-map_metadata","-1","-ac","1","-ar","24000","-b:a","48k",str(tmp)],check=True)
        tmp.replace(site/key)
        estimate -= len(text)
        print(index+1,key,charge,flush=True)
    print("Account before/after:",start,balance()[0])



HEAD = '<link rel="stylesheet" href="/listen.css"><script defer src="/listen.js"></script>'


def control(profile, locale):
    en = "/" + path_for("en", profile["en"])
    ind = "/" + path_for("id", profile["id"])
    default = ind if locale == "id" else en
    caption = "Dengarkan" if locale == "id" else "Listen"
    return (f'<profile-audio data-en="{en}" data-id="{ind}">'
            f'<a href="{default}">{caption} (MP3)</a></profile-audio>')


def check_audio(site, manifest, private):
    missing = [key for key in clips(manifest)
               if not (site/key).is_file() or (site/key).stat().st_size == 0]
    (private/"narration-needed.json").write_text(json.dumps(missing, indent=2), "utf8")
    if missing:
        raise ValueError(f"{len(missing)} missing recordings. See {private/'narration-needed.json'}. "
                         "Supply reviewed MP3s or run cast_speech.py with an approved budget.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--private",type=Path,required=True)
    parser.add_argument("--site",type=Path,required=True)
    parser.add_argument("--credits",type=int,default=0,help="Total cap including prior attempts in this private folder")
    parser.add_argument("--sample",type=int,help="Limit to this many per language")
    args = parser.parse_args()
    if args.private.resolve().is_relative_to(args.site.resolve()):
        parser.error("Use a private folder outside the website")
    narrate(args.private,args.site,args.credits,args.sample)
