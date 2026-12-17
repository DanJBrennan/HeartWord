"""Add listening and portrait activities after all localized profiles have been staged."""
from pathlib import Path
import shutil
from bs4 import BeautifulSoup

LABELS = {
    "en": ("Listen & play", "Hear the stories, then see who you can find.", "Listen to stories", "Find a character", "Print cards"),
    "id": ("Dengarkan dan bermain", "Dengarkan kisahnya, lalu cari tokohnya.", "Dengarkan kisah", "Cari tokoh", "Cetak kartu"),
    "ne": ("सुनौँ र खेलौँ", "कथा सुनौँ अनि पात्रलाई चिनौँ।", "कथा सुन्नुहोस्", "पात्र खोज्नुहोस्", "कार्ड छाप्नुहोस्"),
}


def decorate(doc, slug, lang):
    for old in doc.select('#discover, .discover-home, link[href="/discover.css"], script[src="/discover.js"]'):
        old.decompose()
    doc.head.append(BeautifulSoup('<link rel="stylesheet" href="/discover.css">',"html.parser"))
    title, intro, listen, find, cards = LABELS[lang]
    if slug == "index":
        root = "/" if lang=="en" else "/"+lang+"/"
        doc.select_one(".shelf").append(BeautifulSoup(
            f'<a class="discover-home" href="{root}characters#discover">'
            f'<strong>{title}</strong><span>{intro} →</span></a>',"html.parser"))
        return
    directory = slug=="characters"
    panels=doc.select(".story[data-page]" if directory else ".cast-person")
    if not panels or any(not p.select_one("profile-audio[data-en][data-id]") or
                         not p.select_one(".watch-person") or not p.select_one(".passage span,.cast-refs span")
                         for p in panels):
        raise ValueError("Missing character stories, references or scenes in "+slug)
    target = doc.select_one(".tools" if directory else ".cast-top")
    target.insert_after(BeautifulSoup(
        f'<div id="discover" role="region" hidden aria-labelledby="discover-name"><div>'
        f'<h2 id="discover-name">{title}</h2><p>{intro}</p></div>'
        f'<div class="discover-actions"><button type="button" data-playlist>▶ {listen}</button>'
        f'<button type="button" data-find>{find}</button>'
        f'<button type="button" data-cards>{cards}</button></div></div>',"html.parser"))
    doc.head.append(BeautifulSoup('<script defer src="/discover.js"></script>',"html.parser"))


def stage(site, mapping):
    for prefix,lang in [("","en"),("id","id"),("ne","ne")]:
        folder=site/prefix
        if not (folder/"index.html").exists():
            continue
        for slug in ["index","characters",*mapping]:
            path=folder/(slug+".html")
            doc=BeautifulSoup(path.read_text("utf8"),"html.parser")
            decorate(doc,slug,lang)
            path.write_text(str(doc),"utf8")
    for asset in ("discover.js","discover.css"):
        shutil.copyfile(Path(__file__).with_name(asset),site/asset)
