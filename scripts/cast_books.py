"""Book slugs follow the HeartWord source catalog. Titles are for release PDFs."""
import re
from typing import NamedTuple


BOOKS = {
    "genesis": "Kejadian",
    "exodus": "Keluaran",
    "leviticus": "Imamat",
    "numbers": "Bilangan",
    "deuteronomy": "Ulangan",
    "joshua": "Yosua",
    "judges": "Hakim-hakim",
    "ruth": "Rut",
    "1-samuel": "1 Samuel",
    "2-samuel": "2 Samuel",
    "1-kings": "1 Raja-raja",
    "2-kings": "2 Raja-raja",
    "1-chronicles": "1 Tawarikh",
    "2-chronicles": "2 Tawarikh",
    "ezra": "Ezra",
    "nehemiah": "Nehemia",
    "esther": "Ester",
    "job": "Ayub",
    "psalms": "Mazmur",
    "proverbs": "Amsal",
    "ecclesiastes": "Pengkhotbah",
    "song-of-songs": "Kidung Agung",
    "isaiah": "Yesaya",
    "jeremiah": "Yeremia",
    "lamentations": "Ratapan",
    "ezekiel": "Yehezkiel",
    "daniel": "Daniel",
    "hosea": "Hosea",
    "joel": "Yoel",
    "amos": "Amos",
    "obadiah": "Obaja",
    "jonah": "Yunus",
    "micah": "Mikha",
    "nahum": "Nahum",
    "habakkuk": "Habakuk",
    "zephaniah": "Zefanya",
    "haggai": "Hagai",
    "zechariah": "Zakharia",
    "malachi": "Maleakhi",
    "matthew": "Matius",
    "mark": "Markus",
    "luke": "Lukas",
    "john": "Yohanes",
    "acts": "Kisah Para Rasul",
    "romans": "Roma",
    "1-corinthians": "1 Korintus",
    "2-corinthians": "2 Korintus",
    "galatians": "Galatia",
    "ephesians": "Efesus",
    "philippians": "Filipi",
    "colossians": "Kolose",
    "1-thessalonians": "1 Tesalonika",
    "2-thessalonians": "2 Tesalonika",
    "1-timothy": "1 Timotius",
    "2-timothy": "2 Timotius",
    "titus": "Titus",
    "philemon": "Filemon",
    "hebrews": "Ibrani",
    "james": "Yakobus",
    "1-peter": "1 Petrus",
    "2-peter": "2 Petrus",
    "1-john": "1 Yohanes",
    "2-john": "2 Yohanes",
    "3-john": "3 Yohanes",
    "jude": "Yudas",
    "revelation": "Wahyu",
}
# Preserve the exact project slug when a project uses a variant title.
TITLES = {**BOOKS, "song-of-solomon": "Kidung Agung", "psalm": "Mazmur"}
LANGUAGE = r"[a-z]+(?:-[a-z]+)*"
CARD = re.compile(rf"({LANGUAGE}?)-({'|'.join(TITLES)})-([1-9][0-9]*)(?:-[a-z0-9]+)*")


class Project(NamedTuple):
    language: str
    book: str
    chapter: int

    @property
    def english(self):
        return self.book.replace("-", " ").title().replace(" Of ", " of ")

    @property
    def base(self):
        return f"{self.book.title()}-{self.chapter}-{self.language.title()}-Cast"


def from_card(key):
    match = CARD.fullmatch(key)
    if not match:
        raise ValueError(f"Unknown book or invalid chapter card: {key}")
    return Project(match[1], match[2], int(match[3]))


def from_argument(value):
    parts = value.split(":")
    if len(parts) == 2:
        parts.insert(1, "mark")
    if (len(parts) != 3 or not re.fullmatch(LANGUAGE, parts[0]) or parts[1] not in TITLES
            or not re.fullmatch("[1-9][0-9]*", parts[2])):
        raise ValueError("Expected language:book:chapter, e.g. hatam:1-john:2")
    return Project(parts[0], parts[1], int(parts[2]))
