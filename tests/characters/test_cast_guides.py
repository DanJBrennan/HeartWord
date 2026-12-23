import sqlite3
import hashlib
from unittest.mock import patch
import tempfile
import unittest
from pathlib import Path
from scripts.cast_guides import roster, Project


class TestCastGuides(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.assets = Path(tmp.name)
        (self.assets / "face").write_bytes(b"portrait")
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.executescript("""
            CREATE TABLE projects(id, language,book,chapter);
            CREATE TABLE scenes(id,project_id);
            CREATE TABLE shots(id,scene_id,verse_ref,dialogue_character_id);
            CREATE TABLE shot_characters(shot_id,character_id);
            CREATE TABLE characters(id,name,canon_status);
            CREATE TABLE character_versions(id,character_id,status);
            CREATE TABLE character_assets(id,category,path,content_hash,character_version_id);
            INSERT INTO projects VALUES(1,'hatam','mark',2);
            INSERT INTO scenes VALUES(1,1);
            INSERT INTO shots VALUES(1,1,'Mark 2:1-2',NULL),(2,1,'Mark 2:12',1),(3,1,'Mark 2:13',2);
            INSERT INTO shot_characters VALUES(1,1),(2,1),(3,2);
            INSERT INTO characters VALUES(1,'Jesus','approved'),(2,'Other','draft');
            INSERT INTO character_versions VALUES(1,1,'approved'),(2,1,'draft');
            INSERT INTO character_assets VALUES(1,'headshot','face',NULL,1),(2,'headshot','missing',NULL,2);
        """)

    def read(self):
        return roster(self.db, self.assets, Project("hatam", "mark", 2), 12)

    def test_pilot_and_dialogue(self):
        cast = self.read()
        self.assertEqual(list(cast), ["Jesus"])
        self.assertTrue(cast["Jesus"]["speaking"])
        self.assertEqual(cast["Jesus"]["asset"], 1)

    def test_multiple_states_require_one_named_and_verified_guide_portrait(self):
        digest = hashlib.sha256(b"portrait").hexdigest()
        self.db.execute("UPDATE character_assets SET content_hash=? WHERE id=1", (digest,))
        self.db.execute("INSERT INTO character_assets VALUES(3,'headshot','later',NULL,1)")
        with self.assertRaises(ValueError):
            self.read()
        with patch.dict("scripts.cast_guides.FRAMES", {
            digest: dict(name="Jesus", guidePortrait=True, frame=[.5, .5, .7])
        }):
            self.assertEqual(self.read()["Jesus"]["asset"], 1)
            (self.assets / "face").write_bytes(b"changed")
            with self.assertRaisesRegex(ValueError, "Hash mismatch"):
                self.read()

    def test_reject_unapproved_or_changed_assets(self):
        for sql in ["UPDATE characters SET canon_status='draft'",
                    "UPDATE character_versions SET status='draft'",
                    "UPDATE character_assets SET content_hash='wrong'",
                    "UPDATE character_assets SET path='../face'",
                    "UPDATE character_assets SET category='turnaround'"]:
            with self.subTest(sql=sql):
                self.db.execute(sql)
                with self.assertRaises(ValueError):
                    self.read()
                self.db.rollback()
