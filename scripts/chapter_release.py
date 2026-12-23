"""Prepare a private chapter candidate, review locally and publish that exact commit."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import time

from . import cast_guides, cast_site, cast_speech
from .chapter_card import DOWNLOADS, add_film, digest, inspect_media
from .cast_books import from_card
from .film_library import parse
from .chapter_review import REPORTS, review

REPO = "DanJBrennan/HeartLanguageMedia"
REMOTE = f"https://github.com/{REPO}.git"
MAIN = "refs/heads/main"


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args], encoding="utf8").strip()


def read(file):
    return json.loads(file.read_text("utf-8-sig"))


def fingerprint(info):
    return hashlib.sha256(json.dumps(info, sort_keys=True).encode()).hexdigest()[:12]


def files(folder):
    result = {}
    for f in folder.rglob("*"):
        if f.is_symlink() or getattr(f, "is_junction", lambda: False)():
            raise ValueError(f"No links in release: {f}")
        if f.is_file():
            if f.stat().st_size > 25 * 1024 * 1024:
                raise ValueError(f"Too large for static hosting: {f}")
            result[f.relative_to(folder).as_posix()] = digest(f)
    return result


def editions(path, recipe):
    slug = recipe["slug"]
    result = {}
    for card in [recipe, *recipe.get("editions", [])]:
        key = card["slug"]
        if card is not recipe and (key not in (slug+"-read-along", slug+"-tb")
                                  or key in result or card.get("captions") != "burned-in"):
            raise ValueError("Expected unique burned-in editions of the same chapter")
        card = dict(card, poster=path.parent / card["poster"])
        seconds, media = inspect_media(key, [path.parent / name for name in card["files"]])
        if result:
            _, primary, duration = result[slug]
            if duration != seconds or any(not item["height"] for item in media.values()):
                raise ValueError("Editions must share the film clock and soundtrack")
            media.update({k:v for k,v in primary.items() if not v["height"]})
        result[key] = card, media, seconds
    return result


def build(site, private, data, cards, recordings):
    for card, media, seconds in cards.values():
        add_film(site, card, media, seconds)
    mapping = cast_site.chapters(site)
    pages = {}
    for slug in sorted(mapping, key=len):
        pages.setdefault(mapping[slug], slug)
    cast_guides.build(data, private, list(pages), pages)
    manifest = read(private/"provenance.json")
    # Only request exact content-addressed English and Indonesian clips.
    if recordings:
        for key in cast_speech.clips(manifest):
            source = recordings/Path(key).name
            if not (site/key).exists() and source.is_file():
                shutil.copyfile(source, site/key)
    cast_site.stage(site, private, data)
    for slug, (_, media, _) in cards.items():
        check_pages(site, slug, media)


def check_pages(site, slug, media):
    for prefix in ("", "id", "ne"):
        page = parse((site/prefix/(slug+".html")).read_text("utf8"))
        links = {a["href"] for a in page.select(".downloads a")}
        if links != {DOWNLOADS + name for name in media} or not page.select_one("#cast #discover"):
            raise ValueError(f"Missing downloads or cast on {prefix}/{slug}")
        for player in page.select("profile-audio"):
            for lang in ("en","id"):
                if not (site/player["data-"+lang].lstrip("/")).is_file():
                    raise ValueError("Missing narration")


def prepare(path, data, recordings=None):
    recipe = read(path)
    slug = recipe["slug"]
    from_card(slug)
    cards = editions(path, recipe)
    media = {k:v for _, fileset, _ in cards.values() for k,v in fileset.items()}
    root = data/"revisions"
    root.mkdir(parents=True, exist_ok=True)
    folder = Path(tempfile.mkdtemp(dir=root, prefix="publish-"+slug+"-"))
    repo, private = folder/"candidate", folder/"private"
    print(f"Private release folder: {folder}", flush=True)
    subprocess.run(["git","clone","--quiet","--single-branch","--branch","main",REMOTE,str(repo)], check=True)
    git(repo, "switch", "-qc", "codex/review-"+slug)
    site = repo/"site"
    before = files(site)
    base = git(repo, "rev-parse", "HEAD")
    build(site, private, data, cards, recordings)
    after = files(site)
    changed = sorted(k for k in after if before.get(k) != after[k])
    if before.keys()-after.keys() or any(k.startswith("narration/ne-") for k in changed):
        raise ValueError("Unexpected removal or new Nepali narration. Review separately.")
    if slug+".html" not in changed:
        raise ValueError("No new chapter")
    git(repo, "add", "--", "site")
    git(repo, "-c", "user.name=DanJBrennan", "-c",
        "user.email=DanJBrennan@users.noreply.github.com", "commit", "-qm", "Publish "+slug)
    info = dict(base=base, commit=git(repo, "rev-parse", "HEAD"), slug=slug,
                media=media, editions=list(cards)[1:], changed=changed, hashes=after,
                reports={name: digest(private/name) for name in REPORTS})
    validate(folder, info)
    (folder/"release.json").write_text(json.dumps(info, indent=2), "utf8")
    print(f'Prepared locally. To review run:\nnpm run chapter:release -- review "{folder}"')
    return folder


def validate(folder, info):
    repo = folder/"candidate"
    from_card(info["slug"])
    commit = info["commit"]
    if git(repo, "remote", "get-url", "origin") != REMOTE:
        raise ValueError("Unexpected website repository")
    if git(repo,"rev-parse","HEAD") != commit or git(repo,"show","-s","--format=%P","HEAD") != info["base"]:
        raise ValueError("Candidate or base changed")
    paths = git(repo, "diff", "--no-renames", "--name-only", info["base"], commit).splitlines()
    if sorted(paths) != sorted("site/"+k for k in info["changed"]):
        raise ValueError("Unexpected files in commit")
    if any(k.startswith("narration/ne-") for k in info["changed"]) or git(
            repo,"diff","--no-renames","--diff-filter=D","--name-only",info["base"],commit):
        raise ValueError("Removal or Nepali narration change requires separate review")
    if info["reports"] != {name: digest(folder/"private"/name) for name in REPORTS}:
        raise ValueError("Review records changed")
    if files(repo/"site") != info["hashes"] or git(repo, "status", "--porcelain"):
        raise ValueError("Review files changed. Prepare a fresh candidate.")
    # Include ignored files and check Git's actual bytes, including line endings.
    entries = git(repo, "ls-tree", "-r", commit, "site/").splitlines()
    if len(entries) != len(info["hashes"]):
        raise ValueError("Untracked or missing public files")
    for line in entries:
        mode, kind, oid, name = line.split(maxsplit=3)
        b = (repo/name).read_bytes()
        if mode != "100644" or kind != "blob" or hashlib.sha1(
                b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest() != oid:
            raise ValueError(f"Working copy differs from Git: {name}")
    for name,item in info["media"].items():
        path = Path(item["path"])
        if path.name != name or digest(path) != item["sha256"]:
            raise ValueError(f"Media changed: {name}")


def verify_downloads(media):
    for name,item in media.items():
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp)/"download"
            headers = subprocess.check_output([
                "curl", "-fsS", "--max-time", "1800", "--max-filesize", str(item["size"]),
                "-D", "-", "-o", str(target), DOWNLOADS+name])
            if b"attachment" not in headers.lower() or digest(target) != item["sha256"]:
                raise ValueError(f"Hosted file or download disposition differs: {name}")


def verify_live(folder, info, timeout=600):
    repo = folder/"candidate"
    stop = time.monotonic()+timeout
    while time.monotonic() < stop:
        result = subprocess.check_output(["gh","api",f"repos/{REPO}/commits/{info['commit']}/check-runs"])
        checks = [c for c in json.loads(result)["check_runs"]
                  if c["name"] == "Workers Builds: heart-language-media"]
        if checks and checks[0]["status"] == "completed":
            if checks[0]["conclusion"] != "success":
                raise ValueError("Cloudflare build failed. Inspect the GitHub check before retrying.")
            break
        time.sleep(8)
    else:
        raise TimeoutError("Cloudflare status pending. Retry verify later.")
    for attempt in range(3):
        if git(repo,"ls-remote",REMOTE,MAIN).split()[0] != info["commit"]:
            raise ValueError("main changed since publication")
        if subprocess.run([sys.executable,"verify.py"],cwd=repo).returncode == 0:
            return
        time.sleep(10)
    raise ValueError("Live file verification failed")


def check_github():
    subprocess.run(["gh","api",f"repos/{REPO}","--silent"],check=True)


def publish(folder, info, approval):
    if approval != phrase(info) or read(folder/"release.json") != info:
        raise ValueError("Approval does not match this candidate")
    validate(folder, info)
    repo = folder/"candidate"
    if git(repo,"ls-remote",REMOTE,MAIN).split()[0] != info["base"]:
        raise ValueError("GitHub main changed. Prepare and review a new candidate.")
    check_github()
    verify_downloads(info["media"])
    # A single reviewed child of the exact old tip. Reject even a concurrent reset.
    git(repo,"push","--force-with-lease="+MAIN+":"+info["base"],REMOTE,info["commit"]+":"+MAIN)
    (folder/"published.txt").write_text(info["commit"], "ascii")


def phrase(info):
    return f"Publish {info['slug']} {fingerprint(info)}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    actions = parser.add_subparsers(dest="action",required=True)
    prep = actions.add_parser("prepare")
    prep.add_argument("recipe", type=Path)
    prep.add_argument("--data", type=Path, default=os.getenv("HEARTWORD_DATA_DIR",Path.home()/"HeartWordData"))
    prep.add_argument("--recordings", type=Path, help="Reviewed English and Indonesian clips")
    for name in ("review", "verify"):
        actions.add_parser(name).add_argument("folder",type=Path)
    args = parser.parse_args()
    if args.action=="prepare":
        prepare(args.recipe.resolve(),args.data.resolve(),args.recordings)
        return
    folder = args.folder.resolve()
    info = read(folder/"release.json")
    validate(folder,info)
    if args.action=="review":
        review(folder,info,phrase(info),publish,verify_live)
    else:
        verify_live(folder,info)


if __name__=="__main__":
    main()
