import unittest

from bs4 import BeautifulSoup

from scripts.cast_discovery import LABELS, decorate


class DiscoveryTests(unittest.TestCase):
    def page(self, content):
        return BeautifulSoup("<html><head></head><body>"+content+"</body></html>", "html.parser")

    def test_home_routes_and_localized_controls(self):
        for lang, root in (("en", "/"), ("id", "/id/"), ("ne", "/ne/")):
            doc = self.page('<div class="shelf"></div>')
            for _ in range(2):
                decorate(doc, "index", lang)
            self.assertEqual([a["href"] for a in doc.select(".discover-home")],
                             [root+"characters#discover"])
            self.assertIn(LABELS[lang][0], doc.get_text())
            for slug, anchor, panel in (("characters", "tools", 'class="story" data-page="test"'),
                                        ("other-book-1", "cast-top", 'class="cast-person"')):
                doc = self.page(f'<section id="cast"><div class="{anchor}"></div><div {panel}>'
                                '<profile-audio data-en="/a" data-id="/b"></profile-audio>'
                                '<a class="watch-person"></a><div class="cast-refs"><span>1</span></div>'
                                '</div></section>')
                for _ in range(2):
                    decorate(doc, slug, lang)
                self.assertEqual(len(doc.select('#cast #discover[hidden]')), 1)
                self.assertFalse(doc.select('#cast section'))
                self.assertEqual(len(doc.select('script[src="/discover.js"]')), 1)
                self.assertEqual(len(doc.select('link[href="/discover.css"]')), 1)
                self.assertEqual([b.text.removeprefix("▶ ") for b in doc.select("#discover button")],
                                 list(LABELS[lang][2:]))

    def test_incomplete_cast_blocks_release(self):
        with self.assertRaisesRegex(ValueError, "chapter"):
            decorate(self.page('<div class="cast-person"></div>'), "chapter", "en")
