import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from scripts import cast_nepali as ne


class NepaliTests(unittest.TestCase):
    def test_pilot_covers_thirteen_portraits(self):
        self.assertEqual(len(ne.PILOT), 9)
        self.assertEqual(len(set(p for row in ne.PILOT.values() for p in row["portraits"])), 13)
        self.assertEqual(ne.label("John 6:5–11"), "यूहन्ना ६:५–११")
        self.assertEqual(ne.label("Mark 7 in Nepali · Read Along"), "नेपाली भाषामा मर्कूस ७ · सँगसँगै पढौँ")

    def test_unmatched_profile_has_no_nepali_track(self):
        doc = ne.parse('<div class="cast-person" id="person-jesus"><profile-audio data-en="/en.mp3"></profile-audio><p>Story</p></div>')
        ne.profiles(doc, "hatam-mark-7", {}, True)
        self.assertEqual(doc.p["lang"], "en")
        self.assertNotIn("data-ne",doc.find("profile-audio").attrs)
        with self.assertRaisesRegex(ValueError, "changed Nepali profile"):
            ne.profiles(doc, "nepali-mark-7", {})

    def test_clip_and_script_must_both_match(self):
        key, row=next(iter(ne.PILOT.items()))
        with TemporaryDirectory() as tmp:
            folder=Path(tmp)
            (folder/row["file"]).write_bytes(b"other recording")
            with self.assertRaisesRegex(ValueError, "Changed Nepali pilot audio"):
                ne.clips(folder,folder)
            with patch.dict(row, text="different"):
                with self.assertRaisesRegex(ValueError, "script change"):
                    ne.clips(folder,folder)

    def test_links_and_picker_after_repeated_build(self):
        doc=ne.parse('<head></head><body><div class="language-pick"></div>'
                     '<a href="/nepali-mark-7#person-peter">Peter</a>'
                     '<a href="/guide.pdf">Guide</a><img src="poster.jpg"></body>')
        for _ in range(2):
            ne.links(doc,{"/nepali-mark-7"})
            ne.picker(doc,"nepali-mark-7","ne")
        self.assertEqual(len(doc.select('.language-pick > *')),3)
        self.assertEqual(len(doc.select('link[hreflang=ne]')),1)
        self.assertEqual(doc.select_one("body > a")["href"],"/ne/nepali-mark-7#person-peter")
        self.assertEqual(doc.img["src"],"/poster.jpg")
        self.assertEqual(doc.select("body > a")[1]["href"],"/guide.pdf")
