"""Produce release PDFs from the approved shot cast. No writes to HeartWord."""
import argparse
import hashlib
import io
import json
import math
import os
import re
import sqlite3
from pathlib import Path

if __package__:
    from .cast_profiles import attach_profiles, url
    from .cast_translate import check_translations
    from .cast_books import Project, TITLES, from_argument
else:
    from cast_profiles import attach_profiles, url
    from cast_translate import check_translations
    from cast_books import Project, TITLES, from_argument

from PIL import Image
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

FRAMES = json.loads(Path(__file__).with_name("cast-frames.json").read_text("utf8"))
LABELS = {
    "Beloved son (Mark 12 vineyard parable)": "Beloved son",
    "First servant (Mark 12 vineyard parable)": "First servant",
    "Lead tenant (Mark 12 vineyard parable)": "Lead tenant",
    "Second servant (Mark 12 vineyard parable)": "Second servant",
    "Third servant (Mark 12 vineyard parable)": "Third servant",
    "Vineyard owner (Mark 12 vineyard parable)": "Vineyard owner",
    "slate mantle, spokesperson": "Crowd spokesperson",
    "elder, grey beard": "Elder companion", "man, headwrap": "Man in a headwrap",
    "older woman, cream headscarf": "Listener in cream",
    "older woman, rust headscarf": "Listener in rust", "stern man, spokesperson": "Spokesperson",
    "woman with child": "Woman with child", "young man": "Young companion",
    "young woman": "Young woman", "younger, lean": "Younger scribe",
    "middle-aged, tablet-bearer": "Scribe with tablet", "older, stout": "Older scribe",
    "Spokesman from House of Jairus": "Jairus’s messenger",
    "Woman with the bleeding condition": "Woman with bleeding",
    "Man with Unclean Spirit": "Man with unclean spirit",
    "Man with Withered Hand": "Man with withered hand",
    "Unnamed executioner": "Executioner", "Syrophoenician daughter": "Her daughter",
}
GROUPS = [
    ("The meal and the question", ["Andrew", "Peter", "Principal scribe", "Younger scribe"]),
    ("The listeners and the family", ["Listener in cream", "Listener in rust", "Syrophoenician mother", "Her daughter"]),
    ("The healing", ["Man Jesus heals", "Spokesperson", "Young companion", "Elder companion"]),
]


def label(name, book_title):
    name = name.removesuffix(" (Nepali)")
    if name.startswith(("Crowd witness (", "Scribe (")):
        return LABELS.get(name.split("(")[1][:-1], name)
    name = re.sub(r"^(Friend [1-4]) \(.+, .+\)$", r"\1", name)
    name = re.sub(rf" \(({re.escape(book_title)} \d+|unnamed|mother of the girl)\)$", "", name)
    return LABELS.get(name, name)


# Dan approved these five roles only for the Hatam Mark 10 cut.
# Keep the shared character and voice records unchanged.
MARK10_PORTRAITS = {
    "Principal scribe": [
        "Pharisee in black",
        "generated/hatam/mark-10/cast-revision04/1.05.png",
        [
            0.54,
            0.42,
            0.44
        ],
        "61df4ee144224d4bfb90fa166d8a2d4613cd5b621c40bbe1fe744c48585c2790"
    ],
    "Younger scribe": [
        "Pharisee in a turban",
        "generated/hatam/mark-10/cast-revision04/1.08.png",
        [
            0.61,
            0.41,
            0.46
        ],
        "33b18a9a66497e4a8ab55d6c18945d2b1286ccfd3fe58869be6e810048e48873"
    ],
    "Young woman": [
        "Listener in green",
        "generated/hatam/mark-10/cast-revision04/1.11.png",
        [
            0.32,
            0.43,
            0.38
        ],
        "41334e7404d08bc5efd44d93ab084c3f97042c711e24ce9ea22bc2ea1e5ab9d4"
    ],
    "Listener in rust": [
        "Listener in rust",
        "generated/hatam/mark-10/cast-revision04/1.11.png",
        [
            0.77,
            0.43,
            0.38
        ],
        "41334e7404d08bc5efd44d93ab084c3f97042c711e24ce9ea22bc2ea1e5ab9d4"
    ],
    "Crowd spokesperson": [
        "Crowd spokesperson",
        "generated/hatam/mark-10/cast-revision04/8.12.png",
        [
            0.62,
            0.39,
            0.44
        ],
        "8624693a06a2004776dbca028577049d87382b8f7fc1f27ea2c811c5df7b7308"
    ]
}


def roster(db, assets, project, end=None):
    language, book, chapter = project
    projects = db.execute("SELECT id FROM projects WHERE language=? AND book=? AND chapter=?",
                          project).fetchall()
    if len(projects) != 1:
        raise ValueError(f"Expected one project for {language} {project.english} {chapter}")
    cast = {}
    for cid, name, ref, speaking in db.execute("""
        SELECT DISTINCT ch.id,ch.name,s.verse_ref,s.dialogue_character_id=ch.id
        FROM scenes sc JOIN shots s ON s.scene_id=sc.id
        JOIN shot_characters x ON x.shot_id=s.id JOIN characters ch ON ch.id=x.character_id
        WHERE sc.project_id=? ORDER BY ch.name""", projects[0]):
        if end:
            match = re.fullmatch(rf"{re.escape(project.english)} {chapter}:(\d+)(?:[-–](\d+))?", ref or "")
            if not match or int(match[2] or match[1]) > end:
                continue
        key = label(name, project.english)
        override = MARK10_PORTRAITS.get(key) if project == ("hatam", "mark", 10) else None
        if override:
            key, path, frame, expected = override
        if key in cast:
            if cast[key]["character"] != cid:
                raise ValueError(f"Ambiguous label {key}")
            cast[key]["speaking"] |= bool(speaking)
            if ref and ref not in cast[key]["verses"]:
                cast[key]["verses"].append(ref)
            continue
        if override:
            if hashlib.sha256((assets / path).read_bytes()).hexdigest() != expected:
                raise ValueError(f"Changed Mark 10 portrait for {name}")
            cast[key] = dict(character=cid, original=name, verses=[ref] if ref else [],
                             version="hatam-mark-10-r04", asset=path, sha256=expected,
                             path=path, frame=frame, speaking=bool(speaking))
            continue
        choices = db.execute("""
            SELECT a.id,a.category,a.path,a.content_hash,v.id
            FROM characters ch JOIN character_versions v ON v.character_id=ch.id
            JOIN character_assets a ON a.character_version_id=v.id
            WHERE ch.id=? AND ch.canon_status='approved' AND v.status='approved'
            AND a.category IN ('headshot','turnaround','body_pose')
            ORDER BY CASE a.category WHEN 'headshot' THEN 0 WHEN 'turnaround' THEN 1 ELSE 2 END""",
            (cid,)).fetchall()
        if len({r[4] for r in choices}) != 1:
            raise ValueError(f"Missing or ambiguous approval for {name}")
        if sum(r[1] == "headshot" for r in choices) > 1:
            # Multiple states can share one approved version. Pin the guide
            # portrait by its reviewed digest and verify its bytes below.
            choices = [r for r in choices if r[1] == "headshot"
                       and (entry := FRAMES.get((r[3] or "").lower()))
                       and entry["name"] == name and entry.get("guidePortrait") is True]
            if len(choices) != 1:
                raise ValueError(f"Missing or ambiguous approval for {name}")
        for aid, kind, path, expected, version in choices:
            file = (assets / path).resolve()
            if not file.is_relative_to(assets.resolve()):
                raise ValueError(path)
            digest = hashlib.sha256(file.read_bytes()).hexdigest()
            frame = FRAMES.get(digest)
            if kind != "headshot" and (not frame or frame["name"] != name):
                continue
            if expected and digest != expected.lower():
                raise ValueError(f"Hash mismatch for {name}")
            cast[key] = dict(character=cid, original=name, verses=[ref] if ref else [],
                             version=version, asset=aid, sha256=digest,
                             path=path, frame=frame and frame["frame"], speaking=bool(speaking))
            break
        else:
            raise ValueError(f"Review portrait framing for {name}")
    if not cast:
        raise ValueError("No cast for passage")
    if project == ("nepali", "mark", 7) and "Jesus" in cast:
        standing = db.execute("""SELECT path,content_hash FROM character_assets
            WHERE character_version_id=? AND category='body_pose' AND path LIKE '%/standing-draft.png'""",
            (cast["Jesus"]["version"],)).fetchone()
        if standing:
            path, digest = standing
            file = (assets/path).resolve()
            if not file.is_relative_to(assets.resolve()) or hashlib.sha256(file.read_bytes()).hexdigest() != digest:
                raise ValueError("Unverified standing portrait")
            cast["Jesus"]["standing"] = dict(path=path, sha256=digest)
    return cast


def portrait(assets, record):
    with Image.open(assets / record["path"]) as src:
        w, h = src.size
        if record["frame"]:
            x, y, size = record["frame"]
            size, x, y = w*size, w*x, h*y
        else:
            size, x, y = min(w,h), w/2, h/2
        left = min(max(x-size/2, 0), w-size)
        top = min(max(y-size/2, 0), h-size)
        img = src.crop((left, top, left+size, top+size)).convert("RGB")
        img.thumbnail((520,520), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        img.save(buf, "JPEG", quality=90, optimize=True)
        return buf.getvalue()


def render(file, title, cast, assets, indonesian=False, mark7=False):
    labels = {name: record["indonesian"] if indonesian else name for name,record in cast.items()}
    speaking = "BERDIALOG" if indonesian else "SPEAKING ROLE"
    heading = "Kenali Para Tokoh" if indonesian else "Meet the Cast"
    c = Canvas(str(file), pagesize=(595,842), invariant=1)
    c.setTitle(title + " | " + heading)
    c.setAuthor("Heart Language Media")
    green, paper, gold, rust = "#153c35", "#fbf8f0", "#f7cd92", "#913d23"

    def text(x, y, value, size, font="text", color=green, width=540):
        size = min(size, width/pdfmetrics.stringWidth(value,font,1))
        if size < 7:
            raise ValueError(f"Label too long: {value}")
        c.setFillColor(color)
        c.setFont(font, size)
        c.drawString(x,842-y,value)

    def link(name, x, y, width, height):
        c.linkURL(url(cast[name], "id" if indonesian else "en"),
                  (x,842-y-height,x+width,842-y), thickness=0)

    def photo(name, x, y, side):
        data = portrait(assets, cast[name])
        c.saveState()
        clip = c.beginPath()
        clip.roundRect(x,842-y-side,side,side,4)
        c.clipPath(clip, stroke=0)
        c.drawImage(ImageReader(io.BytesIO(data)),x,842-y-side,side,side)
        c.restoreState()
        link(name,x,y,side,side)

    lead = "Jesus" if "Jesus" in cast else next(iter(cast))
    others = [k for k in cast if k != lead]
    grouped = mark7 and set(others) == {n for _, group in GROUPS for n in group}
    header = 200 if grouped else 152
    c.setFillColor(paper)
    c.rect(0,0,595,842,fill=1,stroke=0)
    c.setFillColor(green)
    c.rect(0,842-header,595,header,fill=1,stroke=0)
    text(27,31,"HEART LANGUAGE MEDIA    /    " + heading.upper(),9,"bold",gold)
    text(26,74,title,31,"book",paper,266 if grouped else 360)
    text(28,101,f"Kenali {len(cast)} tokoh dalam film ini." if indonesian else f"Meet the {len(cast)} characters in the film.",11,"text",paper)
    if grouped and cast[lead].get("standing"):
        text(28,117,"Kami memilih wajah khas Nepal agar kisah" if indonesian else "We chose a Nepali cast so viewers can see",11,"text",paper)
        text(28,133,"Alkitab terasa akrab bagi penonton." if indonesian else "familiar faces in the biblical story.",11,"text",paper)
        photo(lead,302,19,162)
        link(lead,473,19,108,162)
        with Image.open(assets/cast[lead]["standing"]["path"]) as img:
            img.thumbnail((420,630))
            buf = io.BytesIO()
            img.convert("RGB").save(buf, "JPEG", quality=89)
            c.drawImage(ImageReader(io.BytesIO(buf.getvalue())),473,661,108,162,preserveAspectRatio=True)
    else:
        photo(lead,595-header+11,19,header-38)
    text(27,header-20,labels[lead],16,"book",paper,210)
    if cast[lead]["speaking"]:
        position = 84 if lead == "Jesus" else 40 + min(210, pdfmetrics.stringWidth(labels[lead],"book",16))
        text(position,header-20,speaking,8,"bold",gold)
    cols = 4 if len(others)<=16 else 5
    rows = max(1,math.ceil(len(others)/cols))
    step = 552/cols
    height = min(step+44,615/rows)
    side = min(step-11,height-32)
    if grouped:
        side = 127
    if indonesian and not grouped:
        side = min(side, height-37)
    if side < 65:
        raise ValueError("Cast too large for one page")
    if grouped:
        others = [n for _, group in GROUPS for n in group]
    else:
        others.sort(key=lambda n:(not cast[n]["speaking"], n))
    for i,name in enumerate(others):
        row,col = divmod(i,cols)
        x = 27+col*step
        y = 170+row*height
        if grouped:
            y = 238+row*193
            if col==0:
                titles = ["Jamuan dan pertanyaan", "Para pendengar dan keluarga", "Penyembuhan"]
                text(27,y-10,titles[row] if indonesian else GROUPS[row][0],16,"book")
        photo(name,x,y,side)
        caption = labels[name]
        if indonesian and pdfmetrics.stringWidth(caption, "bold", 8.8) > step-6 and " " in caption:
            words = caption.split()
            split = min(range(1,len(words)), key=lambda k: abs(len(" ".join(words[:k]))-len(" ".join(words[k:]))))
            text(x,y+side+9," ".join(words[:split]),9,"bold",green,step-6)
            text(x,y+side+19," ".join(words[split:]),9,"bold",green,step-6)
            offset = 29
        else:
            text(x,y+side+13,caption,10.3,"bold",green,step-6)
            offset = 24
        if cast[name]["speaking"]:
            text(x,y+side+offset,speaking,7.5,"bold",rust)
    c.setStrokeColor("#abb6ac")
    c.line(27,48,568,48)
    text(27,818,"Pilih potret untuk membaca kisah tokoh dan rujukan Alkitab secara daring." if indonesian else "Select a portrait to read the character’s story and Bible references online.",9)
    text(430,818,"heartlanguagemedia.com",10,"bold",rust)
    c.linkURL("https://heartlanguagemedia.com/",(430,20,564,38))
    c.save()


def build(root, out, chapters, pages=None):
    out.mkdir(parents=True, exist_ok=True)
    for name,font in [("book","georgia"),("text","segoeui"),("bold","segoeuib")]:
        pdfmetrics.registerFont(TTFont(name, f"C:/Windows/Fonts/{font}.ttf"))
    db = sqlite3.connect((root/"db/heartword.sqlite").resolve().as_uri()+"?mode=ro", uri=True)
    casts = {}
    passages = {}
    try:
        for project in chapters:
            # Only these two published Mark projects have a donor or verse restriction.
            source = project._replace(language="hatam") if project == ("meyah","mark",4) else project
            end = 12 if project == ("hatam","mark",2) else None
            passages[project] = source, end
            casts[project] = roster(db,root/"assets",source,end)
    finally:
        db.close()
    check_translations(casts, out)
    if pages is None:
        pages = {p: f"{p.language}-{p.book}-{p.chapter}" for p in casts}
    attach_profiles(casts, out, pages)
    manifest = {}
    for project,cast in casts.items():
        language, book, chapter = project
        source, end = passages[project]
        passage = str(chapter) + (":1–12" if end else "")
        language_id = "Nepal" if language == "nepali" else language.title()
        for locale in ("en", "id"):
            indonesian = locale == "id"
            title = (f"{TITLES[book]} {passage} dalam bahasa {language_id}" if indonesian
                     else f"{project.english} {passage} in {language.title()}")
            suffix = "-id" if indonesian else ""
            file = out/f"{project.base}{suffix}.pdf"
            render(file,title,cast,root/"assets",indonesian,(book,chapter)==("mark",7))
            manifest[file.name] = dict(source=source.language, book=book, chapter=chapter, locale=locale, cast=cast,
                                       sha256=hashlib.sha256(file.read_bytes()).hexdigest())
            print(file.name,len(cast))
    (out/"provenance.json").write_text(json.dumps(manifest,indent=2),"utf8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data",type=Path,default=os.getenv("HEARTWORD_DATA_DIR",Path.home()/"HeartWordData"))
    parser.add_argument("--out",type=Path,required=True,help="Private staging folder")
    parser.add_argument("--chapter",action="append",type=from_argument,help="language:book:chapter (language:chapter for Mark)")
    parser.add_argument("--site", type=Path, help="Update a staging copy of both catalogs and chapter pages")
    args = parser.parse_args()
    chapters = args.chapter
    pages = None
    if args.site:
        if __package__:
            from . import cast_site
        else:
            import cast_site
        if chapters or args.out.resolve().is_relative_to(args.site.resolve()):
            parser.error("Use a private --out outside --site, without --chapter")
        mapping = cast_site.chapters(args.site)
        pages = {}
        for slug in sorted(mapping, key=len):
            pages.setdefault(mapping[slug],slug)
        chapters = list(pages)
    build(args.data,args.out,chapters or [Project("hatam","mark",i) for i in range(2,8)]+[Project("meyah","mark",4),Project("nepali","mark",7)], pages)
    if args.site:
        cast_site.stage(args.site, args.out, args.data)
