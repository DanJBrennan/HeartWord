import json
import tempfile
import unittest
from pathlib import Path

from scripts.cast_books import Project
from scripts.cast_guides import label
from scripts.cast_translate import check_translations, resolve, translate


def cast_for(*names):
    return {name: dict(original=name, character=str(index), verses=["Acts 13:9"])
            for index,name in enumerate(names)}


class TestIndonesianCast(unittest.TestCase):
    def test_biblical_names_roles_and_relationships(self):
        for english, expected in [
            ("Moses","Musa"), ("Elijah","Elia"), ("Mary Magdalene","Maria Magdalena"),
            ("King David","Raja Daud"), ("King Saul","Raja Saul"), ("Bartimaeus","Bartimeus"),
            ("Roman soldier #3","Prajurit Romawi 3"), ("Pharisee 2","Orang Farisi 2"),
            ("Mother of Jesus","Ibu Yesus"), ("Moses’ sister","Saudara perempuan Musa"),
            ("David's wife","Istri Daud"), ("Joseph, son of Jacob","Yusuf, anak laki-laki Yakub"),
        ]:
            with self.subTest(english=english):
                self.assertEqual(translate(english,{})[0],expected)

    def test_reviewed_caption_wins_without_leaking_to_other_projects(self):
        overrides = {"Mary": "Maria", "hatam:acts:13|Saul": "Saulus", "hatam:acts:13|Mary":"Maria A"}
        for chapter, expected in [(13, "Maria A"), (14, "Maria")]:
            cast = cast_for("Saul", "Mary")
            pending = resolve(Project("hatam","acts",chapter),cast,overrides)
            self.assertEqual(cast["Mary"]["indonesian"],expected)
            if chapter == 13:
                self.assertEqual(cast["Saul"]["indonesian"], "Saulus")
                self.assertEqual(pending, [])
            else:
                self.assertEqual(pending[0]["key"],"hatam:acts:14|Saul")

    def test_collect_all_uncertainties_and_clear_after_success(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            a = Project("hatam","acts",13)
            b = Project("hatam","acts",14)
            unknown = "Scribe (young, by the gate)"
            self.assertEqual(label(unknown,"Acts"), unknown)
            with self.assertRaisesRegex(ValueError, "4 Indonesian captions"):
                check_translations({a:cast_for("Saul",unknown), b:cast_for("Judas","Jude")}, folder)
            report = folder/"translation-review.json"
            rows = json.loads(report.read_text("utf8"))
            self.assertEqual(rows[0]["verses"],["Acts 13:9"])
            self.assertIn("Saulus",rows[0]["reason"])
            self.assertIsNone(rows[1]["proposed"])
            self.assertEqual(rows[2]["proposed"],"Yudas")
            self.assertEqual(rows[3]["proposed"],"Yudas")
            cast = cast_for("Paul","John the Baptist")
            check_translations({a:cast},folder)
            self.assertEqual(json.loads(report.read_text("utf8")),[])
            self.assertEqual(cast["John the Baptist"]["translation_basis"],"cast-id.json")
            self.assertEqual(cast["Paul"]["indonesian"],"Paulus")
