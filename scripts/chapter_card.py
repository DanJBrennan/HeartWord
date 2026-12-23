"""Add a reviewed film's web encodes to a private staging copy before cast:guides."""
import hashlib
import json
import re
import subprocess
from html import escape
from pathlib import Path

from PIL import Image, ImageOps

if __package__:
    from .cast_books import from_card
    from .film_library import ORIGIN, parse
else:
    from cast_books import from_card
    from film_library import ORIGIN, parse

DOWNLOADS = "https://downloads.heartlanguagemedia.com/"


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def inspect_media(slug, paths):
    media = {}
    duration = None
    for path in paths:
        match = re.fullmatch(re.escape(slug) + r"-(?:([1-9]\d{2,3})p\.mp4|soundtrack\.m4a)", path.name)
        if not match or path.name in media:
            raise ValueError(f"Expected unique {slug}-360p.mp4 or {slug}-soundtrack.m4a style names")
        info = json.loads(subprocess.check_output([
            "ffprobe", "-v", "error", "-show_entries", "stream=codec_type,height:format=duration",
            "-of", "json", str(path.resolve(strict=True))]))
        streams = info["streams"]
        seconds = round(float(info["format"]["duration"]))
        if not any(s["codec_type"] == "audio" for s in streams) or seconds < 1:
            raise ValueError(f"Missing audio or duration in {path}")
        if match[1]:
            if not any(s.get("height") == int(match[1]) for s in streams):
                raise ValueError(f"Check resolution in {path}")
            if duration is not None and abs(duration - seconds) > 1:
                raise ValueError("Film encodes have different runtimes")
            duration = seconds if duration is None else duration
        media[path.name] = dict(path=str(path.resolve()), sha256=digest(path),
                                height=int(match[1] or 0), size=path.stat().st_size)
    if duration is None:
        raise ValueError("At least one MP4 is required")
    return duration, dict(sorted(media.items(), key=lambda pair: pair[1]["height"] or 10000))


def add_film(site, recipe, media, seconds):
    slug = recipe["slug"]
    project = from_card(slug)
    if slug.endswith("-read-along") and recipe.get("captions") != "burned-in":
        raise ValueError("Timed read-along editions require their own reviewed player")
    poster = slug + "-poster.jpg"
    for name in (slug+".html", "id/"+slug+".html", "ne/"+slug+".html", poster, slug+"-thumb.webp"):
        if (site/name).exists():
            raise ValueError("This release would replace an existing file: " + name)
    with Image.open(recipe["poster"]) as image:
        rgb = ImageOps.exif_transpose(image).convert("RGB")
        rgb.thumbnail((1600, 900), Image.Resampling.LANCZOS)
        rgb.save(site/poster, quality=90)
    for code in ("en", "id", "ne"):
        for field in ("title", "description"):
            if not isinstance(recipe[code][field], str) or not recipe[code][field].strip():
                raise ValueError(f"Missing {code} {field}")
    video = DOWNLOADS + next(iter(media))
    xml = site/"sitemap.xml"
    sitemap = xml.read_text("utf8")
    for code, prefix in (("en", ""), ("id", "id/")):
        folder = site/prefix
        title = escape(recipe[code]["title"])
        description = escape(recipe[code]["description"])
        url = ORIGIN + "/" + prefix + slug
        runtime = f"{seconds//60} min {seconds%60} sec"
        if code == "id":
            runtime = runtime.replace("min", "menit").replace("sec", "detik")
        rows, links = [], []
        for filename, item in media.items():
            label = (str(item["height"])+"p MP4" if item["height"] else
                     ("Audio only" if code == "en" else "Audio saja"))
            link = f'<a href="{DOWNLOADS}{filename}">{label}</a>'
            links.append(link)
            rows.append(f'<div><dt>{link}</dt><dd></dd><dd>{item["size"]/1e6:.1f} MB</dd></div>')
        action, save, back = (("Open film page", "Download for offline use", "Browse all films and recordings")
                              if code == "en" else ("Buka halaman film", "Unduh untuk ditonton luring", "Semua film"))
        home = folder/"index.html"
        doc = parse(home.read_text("utf8"))
        group = doc.find(id="catalog-"+project.language)
        if doc.find(id=slug) or not group:
            raise ValueError("Expected an existing language library and a new film ID: "+slug)
        group.parent.append(parse(f"""<details class="chapter" id="{slug}">
<summary><span class="chapter-label"><strong>{title}</strong><span>{runtime}</span></span></summary>
<dl class="formats">{''.join(rows)}</dl>
<div class="film-links"><a href="/{prefix}{slug}">{action} ↗</a></div></details>"""))
        home.write_text(str(doc), "utf8")
        page = f"""<!doctype html><html lang="{code}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} | Heart Language Media</title><meta name="description" content="{description}">
<link rel="canonical" href="{url}"><link rel="icon" href="/brand-mark.png">
<link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/watch.css">
<meta property="og:title" content="{title}"><meta property="og:description" content="{description}">
<meta property="og:type" content="video.other"><meta property="og:url" content="{url}">
<meta property="og:image" content="{ORIGIN}/{poster}"><script defer src="/language.js"></script>
</head><body><div class="language-bar"><div class="language-row"><a class="hatam-link"></a>
<div class="language-pick"></div></div></div>
<main><div class="screen"><div class="frame"><div class="intro"><h1>{title}</h1><span>{runtime}</span></div>
<video controls playsinline preload="none" aria-label="{title}" poster="/{poster}" src="{video}"
 data-duration-seconds="{seconds}"></video></div></div>
<article><p>{description}</p><h2>{save}</h2><div class="options">{''.join(links)}</div>
<a class="back" href="/{prefix}#downloads">← {back}</a></article></main></body></html>"""
        if code == "en":
            # Nepali pages are regenerated from English on every catalog rebuild.
            copy = escape(json.dumps({k: recipe["ne"][k] for k in ("title","description")}, ensure_ascii=False))
            page = page.replace("</head>", f'<meta name="hlm-ne" content="{copy}"></head>')
        (folder/(slug+".html")).write_text(page, "utf8")
        sitemap = sitemap.replace("</urlset>", f"  <url><loc>{url}</loc></url>\n</urlset>")
    xml.write_text(sitemap, "utf8")
    return project


def finish_nepali(site, recipe):
    """Use the supplied Nepali copy even for titles outside the legacy phrase list."""
    slug = recipe["slug"]
    name = recipe["ne"]["title"]
    description = recipe["ne"]["description"]
    for page in ("index", from_card(slug).language, slug):
        file = site/"ne"/(page+".html")
        doc = parse(file.read_text("utf8"))
        if page == slug:
            doc.title.string = name+" | Heart Language Media"
            doc.h1.string = name
            doc.article.p.string = description
            doc.video["aria-label"] = name
            doc.select_one('meta[name="description"]')["content"] = description
            for key, value in (("title", name), ("description", description), ("url", ORIGIN+"/ne/"+slug)):
                doc.select_one(f'meta[property="og:{key}"]')["content"] = value
        else:
            for title in doc.select(f'#{slug} summary strong, .highlights a[href="/ne/{slug}"] strong'):
                title.string = name
        file.write_text(str(doc), "utf8")
