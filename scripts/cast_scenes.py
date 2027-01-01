"""Choose scene starts on the published film clock, then add localized profile links."""
import json
from pathlib import Path
import re
import shutil
import sqlite3
from contextlib import closing

from bs4 import BeautifulSoup

HERE = Path(__file__).parent
REVIEWED = json.loads((HERE/"cast-scenes.json").read_text("utf8"))
# These editions overlay text without changing picture timing.
SAME_CLOCK = {"hatam-mark-7-tb":"hatam-mark-7", "hatam-mark-7-read-along":"hatam-mark-7",
              "hatam-mark-8-tb":"hatam-mark-8", "hatam-mark-8-read-along":"hatam-mark-8",
              "hatam-mark-9-tb":"hatam-mark-9", "hatam-mark-9-read-along":"hatam-mark-9",
              "hatam-mark-10-tb":"hatam-mark-10", "hatam-mark-10-read-along":"hatam-mark-10",
              "hatam-mark-12-tb":"hatam-mark-12", "hatam-mark-12-read-along":"hatam-mark-12",
              "hatam-mark-11-tb":"hatam-mark-11", "hatam-mark-11-read-along":"hatam-mark-11",
              "nepali-mark-7-read-along":"nepali-mark-7"}
LABELS = {
    "en": ("Watch this character", "Group scene"),
    "id": ("Tonton tokoh ini", "Adegan bersama"),
    "ne": ("यो पात्रलाई हेर्नुहोस्", "समूहको दृश्य"),
}


def choose(db, project, seconds):
    """Use only the last rendered edit, never a proportional verse estimate."""
    render = db.execute("""
        SELECT r.id,r.total_duration_ms,m.timeline_json
        FROM chapter_renders r JOIN projects p ON p.id=r.project_id
        LEFT JOIN chapter_render_manifests m ON m.render_id=r.id
        WHERE p.language=? AND p.book=? AND p.chapter=?
        ORDER BY r.created_at DESC, r.rowid DESC LIMIT 1""", project).fetchone()
    if not render or not render[2] or abs(render[1]-seconds*1000)>1000:
        return {}, "No matching final render or duration"
    timeline = json.loads(render[2])
    if not isinstance(timeline,list):
        return {}, "Legacy edit without a shot clock"
    shots = {}
    for shot, person, speaker, ref, framing in db.execute("""
        SELECT s.id,x.character_id,s.dialogue_character_id,s.verse_ref,s.framing
        FROM projects p JOIN scenes sc ON sc.project_id=p.id
        JOIN shots s ON s.scene_id=sc.id JOIN shot_characters x ON x.shot_id=s.id
        WHERE p.language=? AND p.book=? AND p.chapter=?""", project):
        shots.setdefault(shot,[]).append((person,speaker,ref,framing))
    best = {}
    for segment in timeline:
        if not isinstance(segment,dict):
            continue
        start, end = segment.get("startMs"), segment.get("endMs")
        if not all(type(n) in (int,float) for n in (start,end)) or not 0 <= start < end <= render[1]+100:
            continue
        shot = segment.get("shotId")
        cast = shots.get(shot,[])
        if end-start < 1000:
            continue
        for person,speaker,ref,framing in cast:
            speaking = person == speaker
            close = "close" in (framing or "").lower()
            rank = (speaking, len(cast)==1, close, -len(cast), min(4000,end-start), -start)
            if person not in best or rank > best[person][0]:
                best[person] = (rank,dict(at=round((start+min(350,(end-start)/5))/1000,3),
                    render=render[0],shot=shot,verse=ref,framing=framing,cast_count=len(cast),
                    reason="dialogue" if speaking else "shot cast",group=len(cast)>1))
    return {person:record for person,(_,record) in best.items()}, "No qualifying rendered shot"


def clock(doc):
    duration = doc.video.get("data-duration-seconds") if doc.video else None
    if duration and duration.isdigit():
        return int(duration)
    label = doc.select_one(".intro span")
    match = re.fullmatch(r"(\d+) min (\d+) sec",label.get_text(strip=True)) if label else None
    if match:
        return int(match[1])*60+int(match[2])
    raise ValueError("Specify the published runtime with data-duration-seconds on the video")


def plan(site, private, manifest, mapping, data):
    table, issues = {}, []
    for slug,project in mapping.items():
        doc = BeautifulSoup((site/(slug+".html")).read_text("utf8"),"html.parser")
        seconds = clock(doc)
        film = doc.video["src"]
        cast = manifest[project.base+".pdf"]["cast"]
        reviewed = REVIEWED.get(SAME_CLOCK.get(slug,slug))
        candidates = {}
        reason = "Check this edition's final runtime"
        current_file = film.split("?")[0].split("/")[-1]
        if reviewed and reviewed["seconds"] == seconds and current_file.startswith(slug+"-"):
            for scene in reviewed["scenes"]:
                for person in scene["people"]:
                    key = "person-"+person
                    if key in candidates:
                        raise ValueError("Duplicate scene for "+key)
                    candidates[key] = dict(at=scene["at"], group=bool(scene.get("group")),
                        reason=scene.get("group","Individual scene in reviewed cut"))
        elif data:
            database = (data/"db/heartword.sqlite").resolve().as_uri()+"?mode=ro"
            with closing(sqlite3.connect(database,uri=True)) as db:
                selected,reason = choose(db,project,seconds)
            candidates = {r["anchor"]:selected[r["character"]] for r in cast.values()
                          if r["character"] in selected}
        links = {}
        for name,row in cast.items():
            anchor = row["anchor"]
            cue = candidates.get(anchor)
            if not cue or not 0 <= cue["at"] < seconds:
                issues.append(dict(page=slug,profile=anchor,character=name,reason=reason))
            else:
                links[anchor] = dict(cue,name=name,character=row["character"])
        table[slug] = dict(video=film,seconds=seconds,links=links)
    report = private/"scene-review.json"
    report.write_text(json.dumps(dict(films=table,missing=issues),ensure_ascii=False,indent=2),"utf8")
    if issues:
        raise ValueError(f"Review {len(issues)} missing scene starts in {report}")
    return table


def attach(doc,slug,lang,table):
    directory = slug=="characters"
    root = "/" if lang=="en" else f"/{lang}/"
    label,group = LABELS[lang]
    if not directory:
        if doc.video["src"] != table[slug]["video"]:
            raise ValueError("Film source differs in "+lang+"/"+slug)
        doc.video["id"]="film-player"
        doc.video["data-runtime"]=str(table[slug]["seconds"])
    for old in doc.select(".watch-person, .scene-context"):
        old.decompose()
    panels = doc.select(".story[data-page]" if directory else ".cast-person")
    if not panels:
        raise ValueError("No profile panels in "+slug)
    for panel in panels:
        page = panel["data-page"] if directory else slug
        anchor = panel["data-profile"].split("#")[1] if directory else panel["id"]
        cue = table[page]["links"][anchor]
        minute,second = divmod(int(cue["at"]),60)
        timestamp = f"{minute}:{second:02}"
        a = doc.new_tag("a",href=root+page+"#watch-"+anchor)
        a["class"]="watch-person"
        a["data-at"]=str(cue["at"])
        a["data-person"]=anchor
        a.string="▶ "+label+" · "+timestamp
        if cue["group"]:
            hint=doc.new_tag("small")
            hint.string=group
            a.append(hint)
        panel.find("profile-audio").insert_after(a)
    if not directory:
        box=doc.new_tag("div",attrs={"class":"scene-context","hidden":"","role":"status"})
        doc.video.insert_after(box)
        if not doc.select_one('script[src="/scene.js"]'):
            doc.head.append(BeautifulSoup('<script defer src="/scene.js"></script>',"html.parser"))
    if not doc.select_one('link[href="/scene.css"]'):
        doc.head.append(BeautifulSoup('<link rel="stylesheet" href="/scene.css">',"html.parser"))


def stage(site,private,manifest,mapping,data):
    table=plan(site,private,manifest,mapping,data)
    for prefix,lang in [("","en"),("id","id"),("ne","ne")]:
        folder=site/prefix
        if lang=="ne" and not (folder/"index.html").exists():
            continue
        for slug in [*mapping,"characters"]:
            path=folder/(slug+".html")
            doc=BeautifulSoup(path.read_text("utf8"),"html.parser")
            attach(doc,slug,lang,table)
            path.write_text(str(doc),"utf8")
    for asset in ("scene.js","scene.css"):
        shutil.copyfile(HERE/asset,site/asset)
