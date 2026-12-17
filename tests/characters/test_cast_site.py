import tempfile
import unittest
from pathlib import Path
from PIL import Image
from scripts.cast_site import chapters, thumbnail


class TestPublication(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.site = Path(temp.name)
        (self.site / "id").mkdir()
        self.card = ('<details class="chapter simple-chapter" id="hatam-mark-8">'
                     '<summary>Mark 8</summary></details>')
        for prefix in ("", "id"):
            (self.site / prefix / "index.html").write_text(
                self.card + self.card.replace("mark-8", "mark-8-read-along"))

    def test_future_chapters_share_guides(self):
        self.assertEqual(list(chapters(self.site).values()), [("hatam", "mark", 8)] * 2)
        (self.site / "id/index.html").write_text(self.card)
        with self.assertRaises(ValueError):
            chapters(self.site)

    def test_lazy_thumbnail_is_reusable(self):
        Image.new("RGB", (640, 360)).save(self.site / "poster.jpg")
        page = '<video poster="/poster.jpg"></video>'
        card = thumbnail(self.site, "hatam-mark-8", page, self.card)
        self.assertIn('loading="lazy"', card)
        self.assertEqual(card, thumbnail(self.site, "hatam-mark-8", page, card))
        with Image.open(self.site / "hatam-mark-8-thumb.webp") as img:
            self.assertEqual(img.size, (256, 144))
