"""Build the bilingual library and offline sharing assets from the staged catalog."""
from collections import defaultdict
from html import escape
from pathlib import Path
from urllib.parse import quote
import re
import shutil

from bs4 import BeautifulSoup
from PIL import Image
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel

ORIGIN = "https://heartlanguagemedia.com"


def parse(source):
    return BeautifulSoup(source, "html.parser")


def localize_titles(site):
    """Use the localized film headings after all three catalogs have been built."""
    for locale in ("", "id", "ne"):
        root = site / locale
        if not (root / "index.html").exists():
            continue
        titles = {}
        for path in root.glob("*-*-*.html"):
            page = parse(path.read_text("utf8"))
            if not page.h1 or not page.video:
                continue
            title = page.h1.get_text(" ", strip=True)
            titles[path.stem] = title
            if path.stem.endswith("-test-1"):
                titles[path.stem[:-7]] = title.split(" · ")[0]
            before = str(page)
            canonical = page.select_one('link[rel="canonical"]')
            description = page.select_one('meta[name="description"]')
            for tag in page.select('meta[property^="og:"], meta[name^="twitter:"]'):
                field = (tag.get("property") or tag["name"]).split(":", 1)[1]
                if field == "title" and title not in tag["content"]:
                    tag["content"] = page.title.get_text(strip=True)
                elif field == "url" and canonical:
                    tag["content"] = canonical["href"]
                elif field == "description" and description and locale == "ne":
                    tag["content"] = description["content"]
                elif field == "image:alt" and locale == "ne" and "Still from" in tag["content"]:
                    tag["content"] = title
            if str(page) != before:
                path.write_text(str(page), "utf8")

        languages = {slug.split("-")[0] for slug in titles}
        for name in languages | {"index"}:
            path = root / (name + ".html")
            if not path.exists():
                continue
            page = parse(path.read_text("utf8"))
            before = str(page)
            for card in page.select("details.chapter[id]"):
                title = titles.get(card["id"])
                label = card.select_one(".chapter-label > strong")
                if not title or not label:
                    continue
                if name != "index":
                    title = re.sub(r"^.*? भाषामा | (?:in|dalam bahasa) [^·]+?(?= · |$)", "", title)
                badge = label.select_one(".new-film")
                if badge:
                    badge.extract()
                label.string = title
                if badge:
                    label.append(" ")
                    label.append(badge)
                note = card.select_one(".chapter-label > span")
                if note:
                    parts = note.get_text(" ", strip=True).split(" · ")
                    if parts[0] in {"Hatam", "Meyah", "Nepali", "Bahasa Nepal", "हाताम", "मेयाह", "नेपाली"}:
                        parts.pop(0)
                        if len(parts) > 1 and re.fullmatch(r"(?:Markus|Mark|मर्कूस) \d+", parts[0]):
                            parts.pop(0)
                        note.string = " · ".join(parts)
            for link in page.select(".highlights a[href], .reading-links a[href]"):
                title = titles.get(link["href"].rsplit("/", 1)[-1])
                if title:
                    target = link.strong or link
                    new = re.search(r" (New|Baru|नयाँ)(?: →)?$", target.get_text(strip=True))
                    target.string = title + (" " + new[1] if new else "") + (" →" if target is link else "")
            if str(page) != before:
                path.write_text(str(page), "utf8")


def qr_png(address, path):
    code = QRCode(None, QRErrorCorrectLevel.M)
    code.addData(address)
    code.make()
    size = code.getModuleCount()
    image = Image.new("1", (size + 8, size + 8), 1)
    for y in range(size):
        for x in range(size):
            if code.isDark(y, x):
                image.putpixel((x + 4, y + 4), 0)
    image.resize(((size + 8)*12,)*2, Image.Resampling.NEAREST).save(path)


def add_assets(doc):
    if not doc.select_one('script[src="/library.js"]'):
        doc.head.append(parse('<link rel="stylesheet" href="/library.css"><script defer src="/library.js"></script>'))


def formats(card, indonesian):
    labels = {}
    for row in card.select(".formats div"):
        link = row.select_one("dt a")
        size = row.select("dd")[-1].get_text(strip=True)
        if not re.fullmatch(r"[\d.,]+\s*(?:KB|MB|GB)", size):
            raise ValueError(f"Missing size for {link['href']}")
        href = link["href"]
        if href.endswith(".m4a"):
            use = ("Hemat kuota · M4A", "Save data · M4A")
        elif "360p" in href:
            use = ("Ponsel · hemat kuota", "Phone · low data")
        elif "540p" in href or "480p" in href:
            use = ("Ponsel atau tablet", "Phone or tablet")
        else:
            use = ("TV atau proyektor", "TV or projector")
        hint = use[0] if indonesian else use[1]
        row.dd.string = hint
        label = link.get_text(strip=True)
        link["aria-label"] = ("Unduh " if indonesian else "Download ") + label + " · " + size
        labels[href] = (label, hint, size)
    return labels


class Library:
    def __init__(self, site, prefix):
        self.site = site
        self.folder = site / prefix
        self.root = "/id/" if prefix else "/"
        self.id = bool(prefix)
        self.lang = prefix or "en"
        self.qrs = set()

    def t(self, en, id_text):
        return id_text if self.id else en

    def name(self, language):
        return self.t("Nepali", "Nepal") if language == "nepali" else language.title()

    def share(self, slug):
        url = ORIGIN + self.root + slug
        filename = self.lang + "-" + slug.replace("#", "--") + ".png"
        if filename not in self.qrs:
            qr_png(url, self.site / "qr" / filename)
            self.qrs.add(filename)
        return parse(f'<div class="share" data-url="{url}">'
                     f'<a class="wa" rel="noopener noreferrer" target="_blank" href="https://wa.me/?text={quote(url,safe="")}">'
                     f'{self.t("Share on WhatsApp","Bagikan via WhatsApp")} ↗</a>'
                     f'<button type="button" hidden data-copy>{self.t("Copy link","Salin tautan")}</button>'
                     f'<details><summary>{self.t("QR code","Kode QR")}</summary>'
                     f'<img loading="lazy" width="196" height="196" src="/qr/{filename}" alt="{self.t("Scan to open","Pindai untuk membuka")} {slug}">'
                     f'<a href="/qr/{filename}" download>{self.t("Save QR image","Simpan kode QR")} ↓</a></details>'
                     '<span role="status"></span></div>')

    def film(self, slug, language, labels):
        file = self.folder / (slug+".html")
        doc = parse(file.read_text("utf8"))
        add_assets(doc)
        for old in doc.select(".share,.save-help"):
            old.decompose()
        self.top_link(doc, language)
        choices = next(box for box in doc.select(".options") if box.select_one('a[href^="https://downloads."]'))
        if {a["href"] for a in choices.select("a")} != set(labels):
            raise ValueError("Catalog and film downloads differ for "+slug)
        choices["class"] = "options downloads"
        for a in choices.select("a"):
            title, use, size = labels[a["href"]]
            a.attrs.pop("aria-label", None)
            a.clear()
            a.append(parse(f'<strong>↓ {escape(title)}</strong><b>{size}</b><small>{use}</small>'))
        choices.insert_after(self.help())
        doc.select_one(".save-help").insert_after(self.share(slug))
        for panel in doc.select(".cast-person"):
            panel.h3.parent.append(self.share(slug+"#"+panel["id"]))
        for link in doc.select('a[href$="#literacy"]'):
            link["href"] = self.root+"about#literacy"
        file.write_text(str(doc), "utf8")

    def help(self):
        title = self.t("How to save on Android", "Cara menyimpan di Android")
        steps = [self.t("Choose a size. 360p uses the least video data.", "Pilih ukuran. Video 360p paling hemat kuota."),
                 self.t("If the file opens in Chrome, tap ⋮ in the player and choose Download. You can also press and hold the link and choose Download link.",
                        "Jika file terbuka di Chrome, ketuk ⋮ di pemutar lalu pilih Download. Anda juga bisa menekan lama tautan lalu memilih Download link atau Unduh tautan."),
                 self.t("Open Files → Downloads to play it offline.", "Buka File → Download atau Unduhan untuk memutarnya tanpa internet.")]
        return parse(f'<details class="save-help"><summary>{title}</summary><ol>' +
                     ''.join(f'<li><b aria-hidden="true">{icon}</b> {step}</li>' for icon, step in zip(["360p","⋮ ↓","📁"],steps)) +
                     '</ol></details>')

    def top_link(self, doc, language=None):
        link = doc.select_one(".hatam-link")
        link["href"] = self.root + (language or "#downloads")
        link.string = ("← " + self.name(language)) if language else self.t("All films", "Semua film")

    def navigation(self, doc):
        nav = doc.select_one(".site-header nav")
        nav.clear()
        for slug, label in [("#downloads", self.t("Watch films","Tonton film")),
                            ("characters", self.t("Meet the Characters","Kenali Para Tokoh")),
                            ("#read-along", self.t("Read Along","Baca bersama")),
                            ("about", self.t("About us","Tentang kami")),
                            ("partner", self.t("Partner with us","Kerja sama"))]:
            nav.append(parse(f'<a href="{self.root}{slug}">{label}</a>'))
        for old in doc.select(".site-menu"):
            old.decompose()
        nav["id"] = "main-navigation"
        nav.insert_before(parse('<button class="site-menu" type="button" hidden aria-expanded="false" '
                                'aria-controls="main-navigation">☰ Menu</button>'))
        doc.select_one(".site-header .brand")["href"] = self.root
        self.top_link(doc)
        add_assets(doc)


    def subpage(self, home, slug, title, body, intro=""):
        file = self.folder / (slug+".html")
        if file.exists() and 'name="hlm-page"' not in file.read_text("utf8"):
            raise ValueError("Existing page at " + slug)
        doc = parse(str(home).split("<main",1)[0] + '<main id="main"></main>' + str(home.footer) + '</body></html>')
        doc.title.string = title + " | Heart Language Media"
        doc.head.append(parse(f'<meta name="hlm-page" content="{slug}">'))
        doc.select_one('meta[name="description"]')["content"] = intro or doc.title.string
        for tag in doc.select('link[rel="canonical"],link[hreflang]'):
            tag["href"] = ORIGIN + ("/id/" if tag.get("hreflang",self.lang)=="id" else "/") + slug
        for a in doc.select("[data-hlm-lang]"):
            locale = a["data-hlm-lang"]
            a["href"] = ("/id/" if locale=="id" else "/") + slug + "?lang=" + locale
        for script in doc.select('script'):
            if script.get("src","").endswith(("language.js","library.js","playback.js")):
                continue
            if slug != "about" or not script.get("src"):
                script.decompose()
        doc.main.append(parse(f'<div class="wrap library-title"><h1>{title}</h1>' +
                              (f'<p>{intro}</p>' if intro else '') + '</div>'))
        doc.main.append(parse(body))
        file.write_text(str(doc), "utf8")

    def split_info(self, home):
        # On subsequent releases the two editorial pages are already separate.
        targets = {}
        sections = list(home.main.find_all(recursive=False))
        about, partner = [], []
        for section in sections:
            if section.get("id") in {"downloads","screening-guide","read-along","indonesian-subtitles"} or "hero" in section.get("class",[]):
                continue
            if section.get("id") in {"contact","pray-with-us","how-we-are-funded"}:
                partner.append(section.extract())
            else:
                about.append(section.extract())
        for slug, group, title in [("about",about,self.t("About us","Tentang kami")),
                                   ("partner",partner,self.t("Partner with us","Kerja sama"))]:
            file = self.folder / (slug+".html")
            if not group:
                info = parse(file.read_text("utf8"))
                self.navigation(info)
                file.write_text(str(info),"utf8")
            else:
                toc = ''.join(f'<a href="#{s["id"]}">{escape(s.h2.get_text(" ",strip=True))}</a>'
                              for s in group if s.get("id") and s.h2)
                self.subpage(home,slug,title,'<div class="wrap info-links">'+toc+'</div>'+''.join(map(str,group)))
                info = parse(file.read_text("utf8"))
            targets.update({e["id"]:slug for e in info.select("main [id]")})
        for page in ("about","partner"):
            path = self.folder / (page+".html")
            doc = parse(path.read_text("utf8"))
            for a in doc.select('main a[href^="#"]'):
                anchor = a["href"][1:]
                if anchor and targets.get(anchor) != page:
                    a["href"] = self.root + targets.get(anchor,"") + "#"+anchor
            path.write_text(str(doc),"utf8")
        for a in home.select('main a[href^="#"]'):
            anchor = a["href"][1:]
            if anchor in targets:
                a["href"] = self.root + targets[anchor] + a["href"]
        for slug in ("about","partner"):
            home.main.append(parse(f'<div hidden data-info="{slug}" data-anchors="' +
                                   ' '.join(k for k,v in targets.items() if v==slug)+'"></div>'))
        for tag in home.select('script[src$="instruments.js"],script[src$="demo.js"]'):
            tag.decompose()

    def build(self, mapping):
        path = self.folder / "index.html"
        home = parse(path.read_text("utf8"))
        self.navigation(home)
        for item in home.select('.new-editions,.shelf,.share,.save-help,[data-info],.reading-links'):
            item.decompose()
        self.split_info(home)
        home.select_one(".hero-text p").string = self.t(
            "Watch, listen and share Bible stories in your own language.",
            "Tonton, dengarkan, dan bagikan kisah Alkitab dalam bahasa Anda.")
        action = home.select_one(".hero-actions .text-link")
        action["href"] = self.root+"characters"
        action.string = self.t("Meet the Characters →","Kenali Para Tokoh →")
        groups = defaultdict(list)
        featured = {}
        readings = []
        for slug, project in mapping.items():
            language = project.language
            card = home.find("details", id=slug)
            card.attrs.pop("open",None)
            labels = formats(card,self.id)
            self.film(slug,language,labels)
            groups[language].append(card)
            if slug.endswith("-read-along"):
                label = card.select_one("summary strong").get_text(" ",strip=True)
                readings.append(f'<a href="{self.root}{slug}">{self.name(language)} · {escape(label)} →</a>')
            if slug == f"{language}-{project.book}-{project.chapter}":
                featured[language] = card
        chips, highlights = [], []
        for language, cards in groups.items():
            name = self.name(language)
            title = self.t(f"Films in {name}",f"Film bahasa {name}")
            chips.append(f'<a href="{self.root}{language}">{name} <span>→</span></a>')
            card = featured.get(language,cards[-1])
            label = card.select_one("summary strong").get_text(" ",strip=True)
            img = card.summary.img
            highlights.append(f'<a href="{self.root}{card["id"]}">{img}<span>{name}</span>'
                              f'<strong>{escape(label)}</strong></a>')
            body = parse('<section class="library section" id="downloads"><div class="wrap catalog-group"></div></section>')
            for chapter in cards:
                clone = parse(str(chapter)).details
                for link in clone.select('a[href^="#"]'):
                    if not clone.find(id=link["href"][1:]):
                        link["href"] = self.root + link["href"]
                clone.select_one(".film-links").append(self.share(chapter["id"]))
                body.div.append(clone)
            body.div.append(self.help())
            body.div.append(parse(f'<a href="{self.root}#screening-guide">{self.t("Screening and sharing guide","Panduan menonton bersama dan berbagi")} →</a>'))
            self.subpage(home, language, title, str(self.share(language))+str(body),
                         self.t("Choose a chapter to watch, listen, download or meet the cast.",
                                "Pilih pasal untuk menonton, mendengarkan, mengunduh, atau mengenal para tokoh."))
        if readings:
            home.select_one("#read-along h2").insert_after(parse('<div class="reading-links">'+''.join(readings)+'</div>'))
        shelf = parse('<section class="wrap shelf"><h2>'+self.t("Choose a film language","Pilih bahasa film")+
                      '</h2><div class="languages">'+''.join(chips)+'</div><h2>'+
                      self.t("Featured films","Film pilihan")+'</h2><div class="highlights">'+
                      ''.join(highlights)+'</div></section>')
        home.select_one(".hero").insert_after(shelf)
        catalog = home.select_one("#downloads")
        catalog.select_one(".section-head").append(self.help())
        for language in groups:
            heading = home.find(id="catalog-"+language)
            if heading:
                heading.clear()
                heading.append(parse(f'<a href="{self.root}{language}">{self.name(language)} →</a>'))
        home.select_one(".shelf").insert_after(catalog.extract())
        path.write_text(str(home),"utf8")
        directory = self.folder / "characters.html"
        doc = parse(directory.read_text("utf8"))
        add_assets(doc)
        for story in doc.select(".story[data-profile]"):
            story.append(self.share(story["data-profile"].removeprefix(self.root)))
        directory.write_text(str(doc),"utf8")
        return [self.root + slug for slug in [*groups,"about","partner"]]


def stage(site, mapping):
    (site/"qr").mkdir(exist_ok=True)
    for name in ("library.css","library.js"):
        shutil.copyfile(Path(__file__).with_name(name),site/name)
    sitemap = site/"sitemap.xml"
    xml = sitemap.read_text("utf8")
    for prefix in ("","id"):
        for path in Library(site,prefix).build(mapping):
            link = "<loc>"+ORIGIN+path+"</loc>"
            if link not in xml:
                xml = xml.replace("</urlset>", f"  <url>{link}</url>\n</urlset>")
    sitemap.write_text(xml,"utf8")
