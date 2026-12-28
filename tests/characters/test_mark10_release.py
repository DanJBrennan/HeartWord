import unittest
from unittest.mock import Mock

from scripts.cast_books import Project
from scripts.cast_guides import MARK10_PORTRAITS, roster
from scripts.cast_scenes import REVIEWED, SAME_CLOCK


class Mark10Release(unittest.TestCase):
    def test_edition_clocks(self):
        for suffix in ("-tb", "-read-along"):
            self.assertEqual(SAME_CLOCK["hatam-mark-10" + suffix], "hatam-mark-10")
        entry = REVIEWED["hatam-mark-10"]
        self.assertEqual(entry["seconds"], 758)
        people = [p for scene in entry["scenes"] for p in scene["people"]]
        self.assertEqual(len(set(people)), 26)
        self.assertEqual(len(people), 26)
        self.assertTrue(all(16 <= s["at"] < 721 for s in entry["scenes"]))

    def test_recast_is_chapter_specific_and_hash_checked(self):
        self.assertEqual(len(MARK10_PORTRAITS), 5)
        for chapter in (9, 10):
            db, assets = Mock(), Mock()
            db.execute.side_effect = [
                Mock(fetchall=lambda: [("project",)]),
                [("id", "Principal scribe", f"Mark {chapter}:2", 1)],
                Mock(fetchall=lambda: []),
            ]
            from pathlib import Path
            from tempfile import TemporaryDirectory
            with TemporaryDirectory() as temp:
                assets = Path(temp)
                portrait = assets / MARK10_PORTRAITS["Principal scribe"][1]
                portrait.parent.mkdir(parents=True)
                portrait.write_bytes(b"wrong image")
                reason = "Changed Mark 10 portrait" if chapter == 10 else "Missing or ambiguous"
                with self.assertRaisesRegex(ValueError, reason):
                    roster(db, assets, Project("hatam", "mark", chapter))
