"""Offline caption translations for release PDFs. Never infer a character's identity."""
import json
import re
from collections import defaultdict
from pathlib import Path

# Indonesian Terjemahan Baru spellings. See docs/plans/heart-language-media-site.md.
# Each source identifies a passage to check, not a claim about the current scene.
NAMES = {}
ROLES = {}


def terms(target, source, entries):
    for pair in entries.strip().split("|"):
        english, _, translation = pair.strip().partition("=")
        target[english.casefold()] = (translation or english, source)


terms(NAMES, "Genesis 2–5", """
Adam|Eve=Hawa|Cain=Kain|Abel=Habel|Seth=Set|Enoch=Henokh|Lamech=Lamekh|Methuselah=Metusalah
""")
terms(NAMES, "Genesis 6–11", "Noah=Nuh|Shem=Sem|Ham|Japheth=Yafet|Terah=Terah|Lot|Abram|Sarai")
terms(NAMES, "Genesis 17–30", """
Abraham|Sarah=Sara|Hagar|Ishmael=Ismael|Isaac=Ishak|Rebekah=Ribka|Esau|Jacob=Yakub|
Leah=Lea|Rachel=Rahel|Laban|Judah=Yehuda|Reuben=Ruben|Simeon|Levi=Lewi|Joseph=Yusuf
""")
terms(NAMES, "Genesis 35–50", "Benjamin=Benyamin|Potiphar=Potifar|Pharaoh=Firaun|Manasseh=Manasye|Ephraim=Efraim")
terms(NAMES, "Exodus 2–4, 15, 18", "Moses=Musa|Aaron=Harun|Miriam=Miryam|Zipporah=Zipora|Jethro=Yitro")
terms(NAMES, "Numbers 13, Joshua 2", "Caleb=Kaleb|Joshua=Yosua|Rahab|Nun")
terms(NAMES, "Judges 4, 6, 16", "Deborah=Debora|Barak|Sisera|Gideon|Samson=Simson|Delilah=Delila")
terms(NAMES, "Ruth 1–4", "Ruth=Rut|Naomi|Boaz=Boas|Orpah=Orpa|Obed")
terms(NAMES, "1 Samuel 1–3, 17–18", "Hannah=Hana|Samuel|Eli|David=Daud|Jesse=Isai|Goliath=Goliat|Jonathan=Yonatan|King Saul=Raja Saul")
terms(NAMES, "2 Samuel 11–15, 1 Kings 1", "Bathsheba=Batsyeba|Uriah=Uria|Nathan=Natan|Absalom|Solomon=Salomo")
terms(NAMES, "1 Kings 18–19, 2 Kings 2", "Elijah=Elia|Elisha=Elisa|Ahab|Jezebel=Izebel")
terms(NAMES, "Esther 1–3", "Esther=Ester|Mordecai=Mordekhai|Haman|Vashti=Wasti")
terms(NAMES, "Daniel 3", "Daniel|Nebuchadnezzar=Nebukadnezar|Shadrach=Sadrakh|Meshach=Mesakh|Abednego")
terms(NAMES, "Matthew 1, Luke 1–2", """
Mary=Maria|Gabriel|Elizabeth=Elisabet|Zechariah=Zakharia|Anna=Hana|Herod=Herodes|
Jesus=Yesus|Jesus Christ=Yesus Kristus|Emmanuel=Imanuel|Caesar Augustus=Kaisar Agustus
""")
terms(NAMES, "Matthew 10, Mark 3, John 1", """
Simon|Simon Peter=Simon Petrus|Peter=Petrus|Andrew=Andreas|James=Yakobus|John=Yohanes|
Zebedee=Zebedeus|Alphaeus=Alfeus|Philip=Filipus|Bartholomew=Bartolomeus|Thomas=Tomas|
Matthew=Matius|Thaddaeus=Tadeus|Judas=Yudas|Nathanael=Natanael
""")
terms(NAMES, "Mark 5–6, 10, 15", "Jairus=Yairus|Herodias|Timaeus=Timeus|Bartimaeus=Bartimeus|Barabbas=Barabas|Simon of Cyrene=Simon dari Kirene")
terms(NAMES, "Luke 19, John 3, 11, 18–19", """
Zacchaeus=Zakheus|Nicodemus=Nikodemus|Lazarus|Martha=Marta|Mary Magdalene=Maria Magdalena|
Mary of Bethany=Maria dari Betania|Caiaphas=Kayafas|Annas=Hanas|Malchus=Malkhus|Pilate=Pilatus|
Pontius Pilate=Pontius Pilatus|Joseph of Arimathea=Yusuf dari Arimatea
""")
terms(NAMES, "Acts 6–10, 16, 18", """
Stephen=Stefanus|Paul=Paulus|Ananias|Barnabas|Cornelius=Kornelius|Timothy=Timotius|Silas|
Lydia=Lidia|Aquila=Akwila|Priscilla=Priskila|Apollos=Apolos|Dorcas=Dorkas|Tabitha=Tabita
""")
terms(NAMES, "TB book titles", """
Ezra|Nehemiah=Nehemia|Job=Ayub|Isaiah=Yesaya|Jeremiah=Yeremia|Ezekiel=Yehezkiel|
Hosea|Joel=Yoel|Amos|Obadiah=Obaja|Jonah=Yunus|Micah=Mikha|Nahum|Habakkuk=Habakuk|
Zephaniah=Zefanya|Haggai=Hagai|Malachi=Maleakhi|Mark=Markus|Luke=Lukas|Titus|Philemon=Filemon|Jude=Yudas
""")
terms(ROLES, "role glossary", """
Pharisee=Orang Farisi|Sadducee=Orang Saduki|Scribe=Ahli Taurat|Teacher of the law=Ahli Taurat|
High priest=Imam besar|Chief priest=Imam kepala|Priest=Imam|Rabbi=Rabi|Prophet=Nabi|
Disciple=Murid|Apostle=Rasul|Teacher=Guru|Fisherman=Nelayan|Tax collector=Pemungut cukai|
Shepherd=Gembala|Farmer=Petani|Sower=Penabur|Merchant=Pedagang|Widow=Janda|
King=Raja|Queen=Ratu|Governor=Gubernur|Soldier=Prajurit|Roman soldier=Prajurit Romawi|
Centurion=Perwira|Guard=Penjaga|Temple guard=Penjaga Bait Allah|Messenger=Utusan|
Angel=Malaikat|Angel of the Lord=Malaikat Tuhan|Witness=Saksi|Bystander=Orang yang menyaksikan|
Crowd member=Anggota kerumunan|Listener=Pendengar|Friend=Teman|Neighbor=Tetangga|
Beggar=Pengemis|Blind man=Pria buta|Blind beggar=Pengemis buta|Deaf man=Pria tuli|
Paralyzed man=Pria lumpuh|Paralytic=Orang lumpuh|Leper=Orang sakit kusta|
Man=Pria|Woman=Perempuan|Child=Anak|Boy=Anak laki-laki|Girl=Anak perempuan|
Mother=Ibu|Father=Ayah|Son=Anak laki-laki|Daughter=Anak perempuan|Wife=Istri|Husband=Suami|
Narrator=Narator|Reader=Pembaca|Servant=Hamba|Prisoner=Tahanan|Samaritan woman=Perempuan Samaria|
Rich young man=Pemuda kaya|Rich man=Orang kaya|Poor widow=Janda miskin|Synagogue leader=Kepala rumah ibadat|
Crowd witness=Saksi di tengah orang banyak|Baker=Juru roti|Cupbearer=Juru minuman|Jailer=Kepala penjara
""")
# A bare Saul can refer to the king even in Acts (13:21). Never guess from book alone.
AMBIGUOUS = {
    "saul": "Saul (king) or Saulus (Paul)",
    "elder": "Penatua (office) or orang yang lebih tua (age)",
    "lord": "Tuhan or tuan, depending on the speaker and addressee",
    "master": "Guru or tuan, depending on the relationship",
    "spirit": "Confirm which spirit the passage identifies",
}

TITLE = {"king": "Raja", "queen": "Ratu", "prophet": "Nabi", "apostle": "Rasul",
         "high priest": "Imam Besar", "priest": "Imam", "angel": "Malaikat"}
FAMILY = {"mother": "Ibu", "father": "Ayah", "son": "Anak laki-laki",
          "daughter": "Anak perempuan", "wife": "Istri", "husband": "Suami",
          "brother": "Saudara laki-laki", "sister": "Saudara perempuan"}


def normalize(value):
    return " ".join(value.replace("’", "'").split()).casefold()


def translate(label, reviewed):
    """Return a caption and its basis, or None and an explanation for review."""
    key = normalize(label)
    if key in reviewed:
        return reviewed[key], "cast-id.json"
    if key in AMBIGUOUS:
        return None, AMBIGUOUS[key]
    if key in NAMES:
        return NAMES[key]
    if key in ROLES:
        return ROLES[key]

    def name(part):
        if part in NAMES:
            return reviewed.get(part, NAMES[part][0])

    numbered = re.fullmatch(r"(.+?) #?([1-9][0-9]*)", key)
    if numbered and numbered[1] in ROLES:
        role = reviewed.get(numbered[1], ROLES[numbered[1]][0])
        return f"{role} {numbered[2]}", "numbered role"
    for title, caption in TITLE.items():
        if key.startswith(title + " "):
            person = name(key[len(title)+1:])
            if person:
                return f"{caption} {person}", "title and biblical name"
    relation = re.fullmatch(r"(.+) of (.+)", key)
    if relation:
        role, person = relation.groups()
    else:
        possessive = re.fullmatch(r"(.+?)(?:'s|(?<=s)') (.+)", key)
        person, role = possessive.groups() if possessive else ("","")
    if role in FAMILY and name(person):
        return f"{FAMILY[role]} {name(person)}", "family relationship"
    related = re.fullmatch(r"(.+?),? (son|daughter|mother|father|wife|husband) of (.+)", key)
    if related and name(related[1]) and name(related[3]):
        return (f"{name(related[1])}, {FAMILY[related[2]].lower()} {name(related[3])}",
                "named family relationship")
    return None, "No confirmed translation for the complete label"


def resolve(project, cast, overrides):
    scope = ":".join(map(str, project)) + "|"
    reviewed = {normalize(key): value for key,value in overrides.items() if "|" not in key}
    reviewed.update({normalize(key[len(scope):]): value for key,value in overrides.items()
                     if key.startswith(scope)})
    by_caption = defaultdict(list)
    pending = {}
    for label, record in cast.items():
        caption, basis = translate(label, reviewed)
        if not isinstance(caption, str) or not caption.strip():
            pending[label] = basis if caption is None else "Blank translation"
            continue
        record["indonesian"] = caption.strip()
        record["translation_basis"] = basis
        by_caption[normalize(caption)].append(label)
    for labels in by_caption.values():
        if len(labels) > 1:
            for label in labels:
                pending[label] = "Same Indonesian caption for " + " / ".join(labels)
    return [dict(key=scope+label, english=label, original=cast[label]["original"],
                 character=cast[label]["character"], verses=cast[label]["verses"],
                 proposed=cast[label].get("indonesian"), reason=reason)
            for label, reason in pending.items()]


def check_translations(casts, out):
    overrides = json.loads(Path(__file__).with_name("cast-id.json").read_text("utf8"))
    pending = [item for project,cast in casts.items() for item in resolve(project,cast,overrides)]
    report = out / "translation-review.json"
    report.write_text(json.dumps(pending, indent=2, ensure_ascii=False)+"\n", "utf8")
    if pending:
        raise ValueError(f"{len(pending)} Indonesian captions need review in {report}. "
                         "Add each key and its confirmed translation to scripts/cast-id.json, then rerun.")
