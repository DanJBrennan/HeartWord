import tempfile
import unittest
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from PIL import Image

from scripts.film_library import Library, formats, parse, ORIGIN


class LibraryTests(unittest.TestCase):
    def test_sharing_preserves_language_and_profile_fragment(self):
        with tempfile.TemporaryDirectory() as folder:
            site = Path(folder)
            (site / "qr").mkdir()
            for prefix in ("", "id"):
                library = Library(site, prefix)
                path = "meyah-acts-3#person-peter"
                share = library.share(path)
                target = ORIGIN + library.root + path
                self.assertEqual(share.div["data-url"], target)
                self.assertEqual(parse_qs(urlparse(share.a["href"]).query), {"text":[target]})
                with Image.open(site / share.img["src"].lstrip("/")) as code:
                    self.assertEqual(code.width, code.height)
                    self.assertEqual(code.getpixel((0,0)), 255)
            self.assertEqual(len(list((site/"qr").glob("*.png"))),2)

    def test_sizes_come_from_the_card(self):
        card = parse('<dl class="formats"><div><dt><a href="/film-360p.mp4">360p MP4</a></dt>'
                     '<dd>Smallest</dd><dd>32,7 MB</dd></div></dl>')
        self.assertEqual(formats(card, True)["/film-360p.mp4"],
                         ("360p MP4","Ponsel · hemat kuota","32,7 MB"))
        self.assertEqual(card.a["href"], "/film-360p.mp4")
        card.select("dd")[-1].string = ""
        with self.assertRaises(ValueError):
            formats(card, False)

    def test_missing_download_blocks_publication(self):
        with tempfile.TemporaryDirectory() as folder:
            site = Path(folder)
            file = site / "meyah-acts-3.html"
            file.write_text('<head></head><a class="hatam-link"></a><div class="options">'
                            '<a href="https://downloads.example.org/unmatched.mp4">360p</a></div>')
            with self.assertRaisesRegex(ValueError, "downloads differ"):
                Library(site, "").film("meyah-acts-3","meyah",{})


    def test_future_chapter_can_be_restaged(self):
        from scripts.cast_books import from_card
        with tempfile.TemporaryDirectory() as folder:
            site = Path(folder)
            (site / "qr").mkdir()
            slug = "meyah-acts-3"
            url = "https://downloads.example.org/acts-360p.mp4"
            shell = ('<html><head><title>Films</title><meta name="description"></head>'
                     '<body><a class="hatam-link"></a><header class="site-header">'
                     '<a class="brand"></a><nav></nav></header>')
            (site / "index.html").write_text(shell + f"""
              <main><section class="hero"><div class="hero-text"><p></p></div>
              <div class="hero-actions"><a class="text-link"></a></div></section>
              <section id="mission"><h2>Mission</h2></section>
              <section id="contact"><h2>Contact</h2></section>
              <section id="downloads"><div class="section-head"></div>
              <details class="chapter" id="{slug}"><summary><img src="/thumb.webp"><strong>Acts 3</strong></summary>
              <dl class="formats"><div><dt><a href="{url}">360p MP4</a></dt><dd></dd><dd>20 MB</dd></div></dl>
              <div class="film-links"><a href="#read-along">Sample</a></div></details></section>
              <section id="read-along"></section></main><footer></footer></body></html>""")
            (site / (slug+".html")).write_text(shell + f'<div class="options"><a href="{url}">360p</a></div></body></html>')
            (site / "characters.html").write_text(shell + '</body></html>')
            for _ in range(2):
                Library(site,"").build({slug:from_card(slug)})
                doc = parse((site / "meyah.html").read_text("utf8"))
                self.assertEqual(len(doc.select("details.chapter")),1)
                self.assertEqual(doc.select_one(".film-links a")["href"], "/#read-along")
                self.assertEqual(len(doc.select(".share")),2)
                self.assertEqual(len(doc.select(".site-menu")),1)
                self.assertEqual(len(doc.select("#main-navigation a")),5)
