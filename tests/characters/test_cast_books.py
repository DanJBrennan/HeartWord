import json
import sqlite3
import tempfile
import unittest
from pathlib import Path

import pymupdf
from PIL import Image
from reportlab.pdfbase.ttfonts import TTFont
from unittest.mock import patch

from scripts.cast_books import BOOKS, Project, from_argument, from_card
from scripts.cast_guides import build
from scripts.cast_site import chapters, stage


class TestBookMapping(unittest.TestCase):
    def test_every_book_round_trips(self):
        self.assertEqual(len(BOOKS), 66)
        bases = set()
        for book in BOOKS:
            project = from_argument(f"hatam:{book}:1")
            self.assertEqual(from_card(f"hatam-{book}-1-read-along"), project)
            bases.add(project.base)
        self.assertEqual(len(bases), 66)
        self.assertEqual(from_argument("hatam:2"), Project("hatam", "mark", 2))
        self.assertEqual(from_card("hatam-1-john-2").english, "1 John")
        self.assertEqual(from_card("hatam-song-of-songs-1").english, "Song of Songs")
        self.assertEqual(from_card("hatam-mark-2").base, "Mark-2-Hatam-Cast")
        for key in ("hatam-4-john-1", "hatam-unknown-2", "hatam-acts-0", "../hatam-mark-2"):
            with self.assertRaises(ValueError):
                from_card(key)

    def test_publication_uses_each_books_own_approved_cast(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        site = root/"site"
        (site/"id").mkdir(parents=True)
        (root/"assets").mkdir()
        (root/"db").mkdir()
        db = sqlite3.connect(root/"db/heartword.sqlite")
        db.executescript("""
            CREATE TABLE projects(id, language, book, chapter);
            CREATE TABLE scenes(id, project_id);
            CREATE TABLE shots(id, scene_id, verse_ref, dialogue_character_id);
            CREATE TABLE shot_characters(shot_id, character_id);
            CREATE TABLE characters(id, name, canon_status);
            CREATE TABLE character_versions(id, character_id, status);
            CREATE TABLE character_assets(id, category, path, content_hash, character_version_id);
        """)
        # Fixture labels exercise translation and project isolation, not story casting.
        cases = [
            ("hatam", "genesis", 2, "Eve", "Hawa", "Kejadian"),
            ("hatam", "john", 2, "Jesus", "Yesus", "Yohanes"),
            ("hatam", "1-john", 2, "Andrew", "Andreas", "1 Yohanes"),
            ("meyah", "acts", 4, "Roman soldier 2", "Prajurit Romawi 2", "Kisah Para Rasul"),
        ]
        cards = []
        for i,(lang,book,num,name,translated,title) in enumerate(cases,1):
            db.execute("INSERT INTO projects VALUES(?,?,?,?)",(i,lang,book,num))
            db.execute("INSERT INTO scenes VALUES(?,?)",(i,i))
            db.execute("INSERT INTO shots VALUES(?,?,?,?)",(i,i,"fixture",i))
            db.execute("INSERT INTO shot_characters VALUES(?,?)",(i,i))
            db.execute("INSERT INTO characters VALUES(?,?,'approved')",(i,name))
            db.execute("INSERT INTO character_versions VALUES(?,?,'approved')",(i,i))
            path = f"{i}.jpg"
            db.execute("INSERT INTO character_assets VALUES(?,'headshot',?,NULL,?)",(i,path,i))
            Image.new("RGB",(100,100),(i*40,10,20)).save(root/"assets"/path)
            key = f"{lang}-{book}-{num}"
            Image.new("RGB",(320,180)).save(site/f"{key}.jpg")
            cards.append(f'<details class="chapter" id="{key}"><summary>Film</summary>'
                         '<div class="film-links"></div></details>')
            for folder in (site, site/"id"):
                (folder/f"{key}.html").write_text(
                    f'<head></head><video poster="/{key}.jpg"></video><a class="back"></a>')
        db.commit()
        db.close()
        for folder in (site, site/"id"):
            (folder/"index.html").write_text("".join(cards))
        private = root/"private"
        # Check all requested projects before producing even the first guide.
        db = sqlite3.connect(root/"db/heartword.sqlite")
        db.execute("UPDATE characters SET name='Saul' WHERE id=4")
        db.commit()
        try:
            with patch("scripts.cast_guides.TTFont", side_effect=lambda name,path: TTFont(name,"Vera.ttf")):
                with self.assertRaisesRegex(ValueError, "translation-review.json"):
                    build(root, private, chapters(site).values())
            review = json.loads((private/"translation-review.json").read_text("utf8"))
            self.assertEqual(review[0]["key"], "meyah:acts:4|Saul")
            self.assertFalse(list(private.glob("*.pdf")))
            db.execute("UPDATE characters SET name=? WHERE id=4", (cases[-1][3],))
            db.commit()
        finally:
            db.close()
        # Use the fonts shipped with ReportLab on non-Windows test hosts.
        with patch("scripts.cast_guides.TTFont", side_effect=lambda name,path: TTFont(name,"Vera.ttf")):
            build(root, private, chapters(site).values())
        from scripts.cast_speech import clips
        with self.assertRaisesRegex(ValueError, "missing recordings"):
            stage(site,private)
        (site/"narration").mkdir()
        for key in clips(json.loads((private/"provenance.json").read_text())):
            (site/key).write_bytes(b"fixture")
        stage(site, private)
        manifest = json.loads((private/"provenance.json").read_text())
        self.assertEqual(len(manifest),2*len(cases))
        for lang,book,num,name,translated,title in cases:
            project = Project(lang,book,num)
            key = f"{lang}-{book}-{num}"
            for folder,suffix,role,heading in [(site,"",name,project.english),(site/"id","-id",translated,title)]:
                pdf = project.base+suffix+".pdf"
                self.assertEqual(list(manifest[pdf]["cast"]),[name])
                with pymupdf.open(site/pdf) as doc:
                    self.assertEqual(len(doc),1)
                    self.assertIn(role, doc[0].get_text())
                    self.assertIn(f"{heading} {num}", doc[0].get_text())
                    links = [item["uri"] for item in doc[0].get_links() if "#person-" in item["uri"]]
                    self.assertEqual(len(links),1)
                    prefix = "/id" if suffix else ""
                    locale = "id" if suffix else "en"
                    self.assertTrue(links[0].startswith(f"https://heartlanguagemedia.com{prefix}/{key}?lang={locale}#"))
                    anchor = links[0].split("#")[1]
                    markup = (folder/f"{key}.html").read_text("utf8")
                    self.assertIn(f'href="#{anchor}"',markup)
                    self.assertIn(f'id="{anchor}"',markup)
                    self.assertIn("<profile-audio",markup)
                    self.assertIn("Baca di Alkitab" if suffix else "Read in the Bible",markup)
                for file in ("index.html",key+".html"):
                    self.assertIn(f'href="/{pdf}"',(folder/file).read_text("utf8"))
                self.assertTrue((site/f"{key}-thumb.webp").is_file())
