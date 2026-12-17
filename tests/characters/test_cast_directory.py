import tempfile
import unittest
from pathlib import Path

from bs4 import BeautifulSoup
from scripts.cast_books import Project
from scripts.cast_directory import assets, directory, link_directory


class TestDirectory(unittest.TestCase):
    def test_refresh_across_chapters_editions_and_portrayals(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        site = Path(tmp.name)
        (site/"id").mkdir()
        (site/"sitemap.xml").write_text("<urlset></urlset>")
        mapping, manifest = {}, {}

        def publish(language, book, number, identity):
            project = Project(language, book, number)
            slug = f"{language}-{book}-{number}"
            mapping[slug] = mapping[slug+"-read-along"] = project
            row = dict(character=identity, page=slug, anchor="person-peter", thumb=identity+".webp",
                       indonesian="Petrus", profile=dict(en="Sample.", id="Contoh.", refs=["mark 3:16"]))
            for suffix in ["", "-id"]:
                manifest[project.base+suffix+".pdf"] = {"cast": {"Peter": row}}

        publish("hatam","mark",3,"a")
        directory(site,manifest,mapping,"en")
        self.assertEqual((site/"characters.html").read_text("utf8").count('<li '),1)
        publish("hatam","acts",2,"a")
        publish("nepali","mark",7,"b")
        for locale, path in [("en","characters.html"),("id","id/characters.html")]:
            link,title = directory(site,manifest,mapping,locale)
            html = BeautifulSoup((site/path).read_text("utf8"),"html.parser")
            self.assertEqual(len(html.select("#people li")),2)
            self.assertEqual(len(html.select(".story")),3)
            self.assertEqual(len(html.select('button[data-film="hatam-acts-2"]')),1)
            self.assertEqual(html.select_one(".portrait strong").text, "Peter" if locale=="en" else "Petrus")
            self.assertTrue(html.select_one(".story > a")["href"].startswith("/id/" if locale=="id" else "/hatam"))
            self.assertEqual(len(html.select(".story profile-audio")),3)
            home = link_directory('<nav aria-label="x"></nav><h2 id="downloads-title"></h2><p></p>',link,title)
            self.assertEqual(link_directory(home,link,title),home)
            self.assertEqual(home.count('class="directory-link"'),2)
        assets(site)
        assets(site)
        self.assertEqual((site/"sitemap.xml").read_text().count('/characters</loc>'),2)
