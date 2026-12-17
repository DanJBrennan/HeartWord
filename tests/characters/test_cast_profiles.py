import json
import tempfile
import unittest
from pathlib import Path

from scripts.cast_books import Project
from scripts.cast_profiles import attach_profiles, profile_key, reference


class TestCastProfiles(unittest.TestCase):
    def test_collect_unfamiliar_roles_before_publication(self):
        project = Project("hatam", "acts", 3)
        cast = {name: dict(original=name, character=name, verses=["Acts 3:1-2", "Mark 3:8"],
                           indonesian=label) for name,label in [("Guard","Penjaga"),("Merchant","Pedagang")]}
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            with self.assertRaisesRegex(ValueError, "2 profiles"):
                attach_profiles({project:cast},out,{project:"hatam-acts-3"})
            review = json.loads((out/"profile-review.json").read_text("utf8"))
            self.assertEqual(len(review),2)
            self.assertEqual(review[0]["draft"]["refs"], ["acts 3:1-2"])
            self.assertIn("Kisah Para Rasul 3:1–2", review[0]["draft"]["id"])
            self.assertNotIn("profile",cast["Guard"])

    def test_scope_and_reading_references(self):
        project = Project("nepali","mark",7)
        self.assertEqual(profile_key(project,"Young companion",{}),"mark:7|companions")
        self.assertEqual(profile_key(project,"Young woman",{}),"mark:7|crowd")
        self.assertEqual(profile_key(project,"Jesus",{"nepali:mark:7|Jesus":{}}),"nepali:mark:7|Jesus")
        self.assertEqual(reference("1-kings 17:1-6","id"),"1 Raja-raja 17:1–6")
        for bad in ("mark 1:8-3","foo 4:8","mark 0:1","mark 6"):
            with self.assertRaises(ValueError):
                reference(bad,"en")
