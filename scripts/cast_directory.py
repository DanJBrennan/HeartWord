"""Publish a static directory from the same release records as the film pages."""
from collections import defaultdict
from html import escape
from pathlib import Path
import shutil

if __package__:
    from . import cast_speech
    from .cast_books import TITLES
    from .cast_profiles import reference
else:
    import cast_speech
    from cast_books import TITLES
    from cast_profiles import reference


def directory(site, manifest, mapping, locale):
    id_page = locale == "id"
    root = "/id/" if id_page else "/"
    title = "Kenali Para Tokoh" if id_page else "Meet the Characters"
    browse = "Semua film" if id_page else "All films"
    description = ("Pilih potret untuk membaca kisah tokoh, menemukan ayat Alkitab, dan menonton filmnya."
                   if id_page else "Choose a portrait to read a story, find the Bible passage, and watch the film.")
    query = "Cari nama atau peran" if id_page else "Search by name or role"
    clear = "Hapus filter" if id_page else "Clear filters"
    close = "Tutup" if id_page else "Close"
    empty = "Tidak ada hasil. Coba nama atau film lain." if id_page else "No matches. Try another name or film."
    watch = "Buka film" if id_page else "Open film"
    readings = "Baca di Alkitab" if id_page else "Read in the Bible"
    cast = "potret" if id_page else "portraits"
    url = root + "characters"
    options, cards = [], []
    people = defaultdict(list)
    for project in dict.fromkeys(mapping.values()):
        entry = manifest[project.base + ("-id.pdf" if id_page else ".pdf")]
        language = "Nepal" if id_page and project.language == "nepali" else project.language.title()
        book = TITLES[project.book] if id_page else project.english
        chapter = f"{book} {project.chapter}"
        if project == ("hatam","mark",2):
            chapter += ":1–12"
        film = f"{language} · {chapter}"
        slug = next(iter(entry["cast"].values()))["page"]
        options.append(f'<option value="{slug}">{film}</option>')
        for name, row in entry["cast"].items():
            # A shared crowd story or a translated name is not an identity.
            label = row["indonesian"] if id_page else name
            people[row["character"]].append((label, name, language, film, row))

    def order(appearances):
        label, name, language, _, _ = appearances[0]
        return name != "Jesus", label.casefold(), language

    for appearances in sorted(people.values(), key=order):
        first, _, _, _, initial = appearances[0]
        search, languages, buttons, stories, fallback = [], [], [], [], []
        for label, name, language, film, row in appearances:
            search.extend([name, row["indonesian"]])
            if language not in languages:
                languages.append(language)
            slug = row["page"]
            href = f'{root}{slug}#{row["anchor"]}'
            buttons.append(f'<button type="button" data-film="{slug}">{film}</button>')
            refs = " · ".join(f'<span>{escape(reference(ref,locale))}</span>' for ref in row["profile"]["refs"])
            stories.append(f'<div class="story" data-page="{slug}" data-profile="{href}" data-photo="/{row["thumb"]}" hidden>'
                           f'<h2>{escape(label)}</h2>{cast_speech.control(row["profile"],locale)}<p>{escape(row["profile"][locale])}</p>'
                           f'<p class="passage"><b>{readings}</b>{refs}</p>'
                           f'<a href="{root}{slug}">{watch} · {film} ↗</a></div>')
            fallback.append(f'<a href="{href}">{film}</a>')
        default = f'{root}{initial["page"]}#{initial["anchor"]}'
        cards.append(f'<li data-names="{escape(" ".join(dict.fromkeys(search)))}">'
                     f'<a class="portrait" href="{default}"><img loading="lazy" decoding="async" alt="" '
                     f'src="/{initial["thumb"]}" width="320" height="320"><strong>{escape(first)}</strong>'
                     f'<span>{" · ".join(languages)}</span></a>'
                     f'<noscript>{"<br>".join(fallback)}</noscript>'
                     f'<template><div class="chapters">{"".join(buttons)}</div>{"".join(stories)}</template></li>')

    def switch(lang, text):
        if lang == locale:
            return f'<span lang="{lang}" aria-current="true">{text}</span>'
        path = "/characters" if lang == "en" else "/id/characters"
        return f'<a lang="{lang}" hreflang="{lang}" data-hlm-lang="{lang}" href="{path}?lang={lang}">{text}</a>'

    html = f"""<!doctype html>
<html lang="{locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · Heart Language Media</title><meta name="description" content="{description}">
<link rel="canonical" href="https://heartlanguagemedia.com{url}">
<link rel="alternate" hreflang="en" href="https://heartlanguagemedia.com/characters">
<link rel="alternate" hreflang="id" href="https://heartlanguagemedia.com/id/characters">
<link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/language.css">
<link rel="stylesheet" href="/characters.css"><script defer src="/language.js"></script>
{cast_speech.HEAD}<script defer src="/characters.js"></script></head>
<body><div class="language-bar"><div class="language-row"><a class="hatam-link" href="{root}#downloads">← {browse}</a>
<div class="language-pick">{switch("en","English")}{switch("id","Indonesia")}</div></div></div>
<header><a class="brand" href="{root}"><img src="/brand-mark.png" alt="" width="38" height="38">Heart Language Media</a></header>
<main><div class="heading"><h1>{title}</h1><p>{description}</p></div>
<div class="tools" hidden>
<label><span aria-hidden="true"></span><input type="search" aria-label="{query}" placeholder="{query}" id="query"></label>
<select aria-label="{browse}" id="film"><option value="">{browse}</option>{"".join(options)}</select>
<button id="clear" type="button">{clear}</button></div>
<p id="count" aria-live="polite" data-unit="{cast}">{len(cards)} {cast}</p>
<ul id="people">{"".join(cards)}</ul><p id="empty" hidden>{empty}</p>
</main><dialog aria-labelledby="person-name"><button type="button" aria-label="{close}" class="close" autofocus>×</button>
<div class="detail"><div class="picture"></div><div class="copy"></div></div></dialog></body></html>"""
    (site / ("id" if id_page else "") / "characters.html").write_text(html, "utf8")
    return url, title


def link_directory(html, url, title):
    if 'class="directory-link"' not in html:
        link = f'<a class="directory-link" href="{url}">{title}</a>'
        if '<nav ' in html:
            pos = html.index("</nav>")
            if 'class="nav-download"' in html[:pos]:
                pos = html.rindex("<a ",0,html.index('class="nav-download"'))
            html = html[:pos] + link + html[pos:]
        if 'id="downloads-title"' in html:
            pos = html.index("</p>",html.index('id="downloads-title"'))
            html = html[:pos] + " " + link + html[pos:]
    return html


def assets(site):
    for name in ("characters.css", "characters.js"):
        shutil.copyfile(Path(__file__).with_name(name), site/name)
    sitemap = site/"sitemap.xml"
    if sitemap.exists():
        xml = sitemap.read_text("utf8")
        for path in ("/characters","/id/characters"):
            url = "https://heartlanguagemedia.com"+path
            if f"<loc>{url}</loc>" not in xml:
                xml = xml.replace("</urlset>",f"  <url><loc>{url}</loc></url>\n</urlset>")
        sitemap.write_bytes(xml.encode())
