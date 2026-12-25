"""Attach bilingual guides to a staging copy of the Heart Language Media site."""
import hashlib
import io
from html import escape
from pathlib import Path
import json
import re
import shutil

if __package__:
    from . import cast_directory, cast_speech, film_library
    from .cast_books import from_card, TITLES
    from .cast_profiles import reference, url
else:
    import cast_directory, cast_speech, film_library
    from cast_books import from_card, TITLES
    from cast_profiles import reference, url

import pymupdf
from bs4 import BeautifulSoup
from PIL import Image


def catalog(site, prefix):
    home = site / prefix / "index.html"
    html = home.read_text("utf8")
    keys = [e["id"] for e in BeautifulSoup(html, "html.parser").select("details.chapter[id]")
            if e["id"] != "nepali-mark-5-34"]
    if not keys or len(set(keys)) != len(keys):
        raise ValueError("Missing or duplicate chapter cards")
    return home, html, keys


def chapters(site):
    keys = catalog(site, "")[2]
    if set(keys) != set(catalog(site, "id")[2]):
        raise ValueError("English and Indonesian catalogs differ")
    return {key: from_card(key) for key in keys}


def thumbnail(site, key, page, card):
    summary = BeautifulSoup(card, "html.parser").summary
    if summary.img:
        if not (site / summary.img["src"].lstrip("/")).is_file():
            raise ValueError(f"Missing thumbnail for {key}")
        return card
    poster = BeautifulSoup(page, "html.parser").video["poster"]
    thumb = f"{key}-thumb.webp"
    with Image.open(site / poster.lstrip("/")) as image:
        image.thumbnail((256, 144), Image.Resampling.LANCZOS)
        image.save(site / thumb, quality=78)
    img = f'<img src="/{thumb}" width="128" height="72" alt="" loading="lazy" decoding="async">'
    return card.replace("chapter simple-chapter", "chapter").replace("<summary>", "<summary>" + img)


def cast_section(entry, title, link, note, locale, manifest):
    id_page = locale == "id"
    cast = entry["cast"]
    action = "Buka panduan" if id_page else "Open cast guide"
    prompt = ("Pilih potret untuk mengenal tokoh dan membaca rujukan Alkitab." if id_page else
              "Choose a portrait to read a short story and find it in the Bible.")
    directory = "Jelajahi semua tokoh" if id_page else "Browse all characters"
    back = "Semua tokoh" if id_page else "All portraits"
    also = "Tonton juga" if id_page else "Also in"
    heading = "Baca di Alkitab" if id_page else "Read in the Bible"
    items, panels = [], []
    prefix = "/id/" if id_page else "/"
    for name, row in sorted(cast.items(),key=lambda pair:(pair[0]!="Jesus",not pair[1]["speaking"])):
        label = escape(row["indonesian"] if id_page else name)
        anchor = row["anchor"]
        photo = f'<img src="/{row["thumb"]}" width="256" height="256" alt="" loading="lazy" decoding="async">'
        items.append(f'<a href="#{anchor}">{photo}<span>{label}</span></a>')
        bio = row["profile"]
        refs = "".join(f'<span>{escape(reference(ref,locale))}</span>' for ref in bio["refs"])
        films = []
        if "|" not in row["profile_key"]:
            for other in manifest.values():
                if other is entry or other["locale"] != locale:
                    continue
                guest = other["cast"].get(name)
                if not guest or guest["character"] != row["character"] or guest["profile_key"] != row["profile_key"]:
                    continue
                book = TITLES[other["book"]] if id_page else other["book"].replace("-"," ").title()
                language = guest["page"].split("-"+other["book"]+"-")[0].title()
                films.append(f'<a href="{prefix}{guest["page"]}#cast">{book} {other["chapter"]} · {language}</a>')
        more = (f'<div class="cast-more">{also} '+ " · ".join(films)+'</div>') if films else ""
        panels.append(f'<div id="{anchor}" class="cast-person" tabindex="-1" aria-labelledby="{anchor}-name">'
                      f'{photo}<div><a class="all-portraits" href="#cast">← {back}</a>'
                      f'<h3 id="{anchor}-name">{label}</h3>{cast_speech.control(bio,locale)}<p>{escape(bio[locale])}</p>'
                      f'<div class="cast-refs"><b>{heading}</b>{refs}</div>{more}</div></div>')
    return (f'<section id="cast" aria-labelledby="cast-title"><div class="cast-top"><div>'
            f'<h2 id="cast-title">{title}</h2><p>{prompt}</p>'
            f'<a class="cast-directory" href="{prefix}characters">{directory} →</a></div>'
            f'{link}<strong>{action} ↗</strong><span>{note}</span></a></div>'
            + "".join(panels) + '<div class="cast-grid">' + "".join(items) + '</div></section>')


def thumbnails(site, private, manifest):
    # Use the actual annotated PDF squares so previews and links always agree.
    for pdf, entry in manifest.items():
        path = private/pdf
        if hashlib.sha256(path.read_bytes()).hexdigest() != entry["sha256"]:
            raise ValueError(f"Changed guide: {pdf}")
        with pymupdf.open(path) as doc:
            if len(doc) != 1:
                raise ValueError(f"Expected one page in {pdf}")
            page = doc[0]
            images = page.get_image_info(xrefs=True)
            links = page.get_links()
            for record in entry["cast"].values():
                href = url(record, entry["locale"])
                boxes = [item["from"] for item in links if item.get("uri")==href]
                squares = [im for im in images if any(
                    max(abs(a-b) for a,b in zip(im["bbox"],box))<1 and abs(box.width-box.height)<1
                    for box in boxes)]
                if len(squares)!=1:
                    raise ValueError(f"Missing or ambiguous portrait for {href}")
                data = doc.extract_image(squares[0]["xref"])["image"]
                thumb = "portrait-" + hashlib.sha256(data).hexdigest()[:20] + ".webp"
                record["thumb"] = thumb
                if not (site/thumb).exists():
                    with Image.open(io.BytesIO(data)) as image:
                        image.thumbnail((320,320),Image.Resampling.LANCZOS)
                        image.save(site/thumb,quality=86)


def stage(site, private, data=None):
    manifest = json.loads((private / "provenance.json").read_text("utf8"))
    mapping = chapters(site)
    cast_speech.check_audio(site,manifest,private)
    thumbnails(site,private,manifest)
    for name in ("listen.css", "listen.js"):
        shutil.copyfile(Path(__file__).with_name(name),site/name)
    cast_directory.assets(site)
    shutil.copyfile(Path(__file__).with_name("cast.css"), site/"cast.css")
    for prefix in ("", "id"):
        home, html, keys = catalog(site, prefix)
        url_path, heading = cast_directory.directory(site, manifest, mapping, "id" if prefix else "en")
        html = cast_directory.link_directory(html, url_path, heading)
        for key in keys:
            base = mapping[key].base
            pdf = base + ("-id.pdf" if prefix else ".pdf")
            entry = manifest[pdf]
            shutil.copyfile(private/pdf, site/pdf)
            file = site / prefix / (key + ".html")
            page = file.read_text("utf8")
            start = html.rindex("<details", 0, html.index(f'id="{key}"'))
            end = html.index("</details>", start)
            card = thumbnail(site, key, page, html[start:end])
            title = "Kenali Para Tokoh" if prefix else "Meet the Cast"
            link = f'<a href="/{pdf}" target="_blank" rel="noopener">'
            note = ("PDF · 1 halaman" if prefix else "PDF · 1 page") + f" · {round((site/pdf).stat().st_size/1000)} KB"
            section = cast_section(entry,title,link,note,entry["locale"],manifest)
            if 'id="cast"' in page:
                page = re.sub('<section [^>]*id="cast".*?</section>',lambda _:section,page,flags=re.S)
            else:
                anchor = '<a class="back"'
                page = page.replace(anchor,section+anchor,1).replace('</head>','<link rel="stylesheet" href="/cast.css"></head>')
            if "Cast.pdf" in card or "Cast-id.pdf" in card:
                card = card.replace(f'"/{base}.pdf"', f'"/{pdf}"').replace("PDF bahasa Inggris", "PDF")
            else:
                pos = card.index("</div>",card.index('<div class="film-links">'))
                card = card[:pos] + link + title + " · PDF ↗</a>" + card[pos:]
            for markup, selector in [(card, ".film-links"), (page, "#cast")]:
                tree = BeautifulSoup(markup, "html.parser")
                links = tree.select(selector + ' a[href$=".pdf"]')
                if len(links)!=1 or links[0]["href"] != "/"+pdf:
                    raise ValueError(f"Check {selector} in {file}")
            if not BeautifulSoup(card,"html.parser").select_one("summary img"):
                raise ValueError(f"Missing thumbnail in {key}")
            html = html[:start] + card + html[end:]
            if 'src="/listen.js"' not in page:
                page = page.replace("</head>",cast_speech.HEAD+"</head>",1)
            file.write_bytes(page.encode())
        home.write_bytes(html.encode())
    # Standalone cast previews supply only a fragment of chapter cards.
    if BeautifulSoup(html, "html.parser").html:
        film_library.stage(site, mapping)
        if (site/"ne"/"index.html").exists():
            if __package__:
                from . import cast_nepali
            else:
                import cast_nepali
            cast_nepali.stage(site)
        if __package__:
            from . import cast_scenes, cast_discovery
        else:
            import cast_scenes, cast_discovery
        cast_scenes.stage(site, private, manifest, mapping, data)
        cast_discovery.stage(site, mapping)
        film_library.localize_titles(site)
