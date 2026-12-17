import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from scripts.cast_speech import clips, narrate, path_for


class TestBiographySpeech(unittest.TestCase):
    def test_deduplicate_per_language_and_invalidate_changed_text(self):
        record = {"profile": {"en": "Hello.", "id": "Halo."}}
        manifest = {lang: {"locale":lang,"cast":{"a":record,"b":record}} for lang in ("en","id")}
        self.assertEqual(len(clips(manifest)),2)
        self.assertNotEqual(path_for("en","Hello."),path_for("en","Hello!"))
        self.assertNotEqual(path_for("en","Hello."),path_for("id","Hello."))

    def test_no_background_spending_or_overage(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            data = {"a":{"locale":"en","cast":{"name":{"profile":{"en":"Hello."}}}}}
            (root/"provenance.json").write_text(json.dumps(data))
            with patch("scripts.cast_speech.request") as request:
                narrate(root,root/"site",0)
                with patch("scripts.cast_speech.balance",return_value=(99,100)):
                    with self.assertRaises(ValueError):
                        narrate(root,root/"site",10)
                (root/"speech-usage.jsonl").write_text('{"reserved":5}\n')
                with patch("scripts.cast_speech.balance",return_value=(0,100)):
                    with self.assertRaises(ValueError):
                        narrate(root,root/"site",10)
                request.assert_not_called()
