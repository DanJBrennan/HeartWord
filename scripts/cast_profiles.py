"""Match release portraits to bilingual Scripture notes before publishing."""
import hashlib
import json
import re
from pathlib import Path

if __package__:
    from .cast_books import TITLES
else:
    from cast_books import TITLES

CROWD = {"Elder companion", "Young companion", "Spokesperson", "Man in a headwrap",
         "Woman with child", "Young woman", "Listener in cream", "Listener in rust"}
SCRIBES = {"Principal scribe", "Older scribe", "Younger scribe", "Scribe with tablet"}
COMPANIONS = {"Elder companion", "Young companion", "Spokesperson"}


def reference(ref, locale):
    match = re.fullmatch(r"([a-z0-9-]+) ([1-9]\d*):([1-9]\d*)(?:-([1-9]\d*))?", ref)
    if not match or match[1] not in TITLES or int(match[4] or match[3]) < int(match[3]):
        raise ValueError(f"Invalid Scripture reference {ref}")
    book = TITLES[match[1]] if locale == "id" else match[1].replace("-", " ").title().replace(" Of ", " of ")
    return book + " " + ref.split(" ")[1].replace("-", "–")


def profile_key(project, name, library):
    scope = f"{project.book}:{project.chapter}|"
    for key in (project.language + ":" + scope + name, scope + name):
        if key in library:
            return key
    if name in CROWD:
        return scope + ("companions" if project.book == "mark" and project.chapter == 7 and name in COMPANIONS else "crowd")
    if name in SCRIBES:
        return scope + "scribes"
    if re.fullmatch(r"Friend [1-4]", name):
        return scope + "friends"
    if re.fullmatch(r"Roman soldier #?\d+", name):
        return "Roman soldier"
    return name


def scene_draft(project, name, record):
    """A shot association can suggest where to look, never a biographical fact."""
    refs = []
    for verse in record["verses"]:
        match = re.fullmatch(rf"{re.escape(project.english)} {project.chapter}:([1-9]\d*)(?:[-–]([1-9]\d*))?", verse)
        if match and int(match[2] or match[1]) >= int(match[1]):
            ref = f"{project.book} {project.chapter}:" + verse.split(":")[-1].replace("–","-")
            if ref not in refs:
                refs.append(ref)
    if not refs:
        return None
    en, ind = reference(refs[0], "en"), reference(refs[0], "id")
    return dict(refs=refs[:3],
                en=f"The film shows {name} in the scene for {en}. Who else is there? "
                   "Compare what you see in the film with what the Bible tells us about this person.",
                id=f"Film ini menampilkan {record['indonesian']} dalam adegan untuk {ind}. Siapa lagi yang ada di sana? "
                   "Bandingkan apa yang kamu lihat dalam film dengan apa yang Alkitab ceritakan tentang tokoh ini.")


def attach_profiles(casts, out, pages):
    library = json.loads(Path(__file__).with_name("cast-profiles.json").read_text("utf8"))
    pending = []
    for project, cast in casts.items():
        slug = pages[project]
        used = set()
        for name, record in cast.items():
            key = profile_key(project, name, library)
            bio = library.get(key)
            anchor = re.sub("[^a-z0-9]+", "-", name.lower()).strip("-")
            if not anchor:
                anchor = hashlib.sha256(name.encode()).hexdigest()[:16]
            reason = None
            if anchor in used:
                reason = "Two portraits would share the same link"
            elif not bio or any(not isinstance(bio.get(lang), str) or not bio[lang].strip() for lang in ("en","id")):
                reason = "Confirm identity and supply both descriptions"
            elif not isinstance(bio.get("refs"),list) or not bio["refs"]:
                reason = "Add Scripture references supporting the profile"
            else:
                try:
                    for ref in bio["refs"]:
                        reference(ref, "en")
                except (ValueError, TypeError) as error:
                    reason = str(error)
            used.add(anchor)
            if reason:
                pending.append(dict(project=slug, label=name, original=record["original"],
                                    character=record["character"], scene_refs=record["verses"],
                                    key=key, reason=reason, draft=bio or scene_draft(project, name, record)))
                continue
            record.update(profile=bio, profile_key=key, page=slug, anchor="person-"+anchor)
    report = out/"profile-review.json"
    report.write_text(json.dumps(pending, indent=2, ensure_ascii=False)+"\n","utf8")
    if pending:
        raise ValueError(f"{len(pending)} profiles need review in {report}. Check scripts/cast-profiles.json.")


def url(record, locale):
    prefix = "/id" if locale == "id" else ""
    return f"https://heartlanguagemedia.com{prefix}/{record['page']}?lang={locale}#{record['anchor']}"
