"""Stage Nepali pages from the English catalog and the pinned Mark 7 pilot."""
from pathlib import Path
from urllib.parse import urlsplit, urljoin
import hashlib
import json
import re
import shutil
from bs4 import Comment
if __package__:
    from .film_library import Library, ORIGIN, parse
else:
    from film_library import Library, ORIGIN, parse

HERE = Path(__file__).parent
COPY = json.loads((HERE/"cast-ne.json").read_text("utf8"))
PILOT = json.loads((HERE/"cast-ne-mark7.json").read_text("utf8"))
MARK7 = {"nepali-mark-7", "nepali-mark-7-read-along"}
INFO = {
    "about": "हामी आफ्नै भाषामा बाइबल हेर्न, सुन्न र परिवारसँग बाँड्न मिल्ने चलचित्र बनाउँछौँ। मूल पाठ र वाचनबाट सुरु गरेर स्थानीय समुदायलाई परिचित लाग्ने अनुहार र सङ्गीत रोज्छौँ।",
    "partner": "आफ्नो भाषाको पाठ र रेकर्डिङ उपलब्ध गराउन, चलचित्र जाँच्न वा समुदायमा देखाउन चाहनुहुन्छ? हामीलाई info@heartlanguagemedia.com मा लेख्नुहोस्।",
    "regions": "बाइबलका पात्रहरूको रूप स्थानीय समुदायलाई परिचित लाग्छ कि लाग्दैन भनेर हामी दर्शकसँग प्रतिक्रिया माग्छौँ।",
    "how-we-make-films": "बाइबलको मूल वाचनलाई आधार बनाएर हामी दृश्य, पात्रका आवाज र स्थानीय वाद्ययन्त्रबाट प्रेरित सङ्गीत तयार गर्छौँ।",
}
DIGITS = str.maketrans("0123456789", "०१२३४५६७८९")


def label(text):
    if text in COPY["ui"]:
        return COPY["ui"][text]
    if text in COPY["names"]:
        return COPY["names"][text]
    if text.startswith("Scan to open"):
        return "खोल्न स्क्यान गर्नुहोस्"
    if text.startswith("Download "):
        return "डाउनलोड गर्नुहोस् " + label(text[9:])
    if text.startswith("Films in "):
        return label(text[9:]) + " भाषाका चलचित्र"
    if text.startswith("PDF · "):
        return text.replace("1 page","१ पृष्ठ")
    if text.startswith("← "):
        return "← " + label(text[2:])
    for language in ("Hatam","Meyah","Nepali"):
        if text.endswith(" in "+language):
            return label(language) + " भाषामा " + label(text.removesuffix(" in "+language))
    if " · " in text:
        return " · ".join(map(label,text.split(" · ")))
    if text.endswith((" →"," ↗")):
        return label(text[:-2])+text[-2:]
    if text.startswith("· "):
        return "· " + label(text[2:])
    if text.endswith(" ·"):
        return label(text[:-2])+" ·"
    if text.endswith(" New"):
        return label(text[:-4])+" नयाँ"
    if re.fullmatch(r"(Markus|Mark|John|Luke|Matthew) [0-9:–, -]+", text):
        book, number = text.split(" ",1)
        return {"John":"यूहन्ना","Luke":"लूका","Matthew":"मत्ती"}.get(book,"मर्कूस") + " " + number.translate(DIGITS)
    if re.fullmatch(r"[0-9.]+ (min [0-9]+ sec|seconds)",text):
        return text.translate(DIGITS).replace("min","मिनेट").replace("seconds","सेकेन्ड").replace("sec","सेकेन्ड")
    if text.startswith(("Voice test ","Open voice test ","Compare voice test ")):
        return {"Voice test ":"आवाजको नमुना ","Open voice test ":"नमुना खोल्नुहोस् ","Compare voice test ":"तुलना गर्नुहोस्, नमुना "}[text[:-1]]+text[-1].translate(DIGITS)
    return text


def clips(site, source):
    audio = {}
    for key, row in PILOT.items():
        if hashlib.sha256(row["text"].encode()).hexdigest() != row["script_sha256"]:
            raise ValueError("Recheck the recording after a Nepali script change: "+row["file"])
        file = site/"narration"/("ne-"+row["sha256"][:24]+".mp3")
        original = source/row["file"] if source else file
        if hashlib.sha256(original.read_bytes()).hexdigest() != row["sha256"]:
            raise ValueError("Changed Nepali pilot audio: "+row["file"])
        if source:
            shutil.copyfile(original,file)
        audio[key] = "/narration/"+file.name
    return audio


def profiles(doc, slug, audio, translated=False):
    seen = set()
    for panel in doc.select(".cast-person, .story[data-page]"):
        page = panel.get("data-page",slug)
        player = panel.find("profile-audio")
        if page not in MARK7:
            if translated:
                panel.p["lang"] = "en"
                panel.p.insert_before(parse('<small class="fallback">यो परिचय अङ्ग्रेजीमा छ। आवाज अङ्ग्रेजी वा इन्डोनेसियालीमा सुन्न सक्नुहुन्छ।</small>'))
            continue
        key = player["data-en"]
        anchor = panel.get("id") or panel["data-profile"].split("#")[1]
        person = anchor.removeprefix("person-")
        if key not in PILOT or person not in PILOT[key]["portraits"]:
            raise ValueError("Review changed Nepali profile: "+anchor)
        seen.add(person)
        player["data-ne"] = audio[key]
        if translated:
            panel.p.string = PILOT[key]["text"]
            player.a["href"] = audio[key]
    if slug in MARK7 or slug=="characters":
        if seen != {p for r in PILOT.values() for p in r["portraits"]}:
            raise ValueError("Incomplete Mark 7 cast in "+slug)


def picker(doc, slug, lang):
    path = "" if slug=="index" else slug
    group = doc.select_one(".language-pick")
    group.clear()
    group["aria-label"] = {"ne":"भाषा","en":"Language","id":"Bahasa"}[lang]
    group["role"] = "group"
    for code,title in [("en","English"),("id","Indonesia"),("ne","नेपाली")]:
        target = ("/" if code=="en" else "/"+code+"/")+path
        if code==lang:
            group.append(parse(f'<span lang="{code}" aria-current="true">{title}</span>'))
        else:
            group.append(parse(f'<a lang="{code}" hreflang="{code}" data-hlm-lang="{code}" href="{target}?lang={code}">{title}</a>'))
    for old in doc.select('link[hreflang="ne"]'):
        old.decompose()
    doc.head.append(parse(f'<link rel="alternate" hreflang="ne" href="{ORIGIN}/ne/{path}">'))
    if not doc.select_one('link[href="/ne.css"]'):
        doc.head.append(parse('<link rel="stylesheet" href="/ne.css">'))


def links(doc, routes):
    for tag in doc.select("[src],[poster],link[href],a[href]"):
        for attr in ("src","poster","href"):
            addr = tag.get(attr)
            if not addr or addr.startswith(("#","/id/","/ne/")) or urlsplit(addr).scheme:
                continue
            u = urlsplit(urljoin("/",addr))
            path = u.path.removesuffix(".html")
            if path=="/index":
                path="/"
            if path in routes:
                path="/ne"+path
            else:
                path=u.path
            tag[attr] = u._replace(path=path).geturl()
    for s in doc.select(".story[data-profile]"):
        s["data-profile"] = "/ne"+s["data-profile"]


def localize(doc, slug, routes, lib, audio):
    doc.html["lang"]="ne"
    path = "" if slug=="index" else slug
    for old in doc.select('script[type="application/ld+json"]'):
        old.decompose()
    for canonical in doc.select('link[rel="canonical"]'):
        canonical["href"]=ORIGIN+"/ne/"+path
    links(doc,routes)
    for button in doc.select(".share"):
        button.replace_with(lib.share(button["data-url"].removeprefix(ORIGIN+"/")))
    for item in doc.select("#people li[data-names]"):
        item["data-names"] += " " + label(item.strong.get_text(strip=True))
    for node in list(doc.body.find_all(string=True)):
        if isinstance(node,Comment) or node.parent.name in ("style","script") or node.find_parent(class_="language-pick"):
            continue
        text = str(node).strip()
        if text:
            translated = label(text)
            if translated != text:
                node.replace_with(str(node).replace(text,translated))
    for tag in doc.select("[aria-label],[placeholder],[alt],[title]"):
        for attr in ("aria-label","placeholder","alt","title"):
            if tag.get(attr):
                tag[attr]=label(tag[attr])
    profiles(doc,slug,audio,True)
    picker(doc,slug,"ne")
    if slug in COPY["films"]:
        doc.article.p.string = COPY["films"][slug]
    if slug=="characters":
        # Keep each regional portrait distinct and put the narrated set first.
        people=doc.find(id="people")
        for item in reversed(people.select('li:has(.story[data-page="nepali-mark-7"])')):
            people.insert(0,item.extract())
        doc.find(id="count")["data-unit"]="तस्बिर"
        doc.find(id="count").string=str(len(doc.select("#people > li")))+" तस्बिर"
        doc.select_one(".heading").append(parse('<a class="ne-cast" href="/ne/characters?film=nepali-mark-7">नेपालीमा मर्कूस ७ का पात्रहरू सुन्नुहोस् →</a>'))
    if slug in INFO:
        doc.main.insert(0,parse('<aside class="ne-info wrap">'+INFO[slug]+'<br><small>थप विवरण अङ्ग्रेजीमा छ।</small></aside>'))
    if slug=="index":
        caption = doc.select_one(".hero-frame figcaption")
        caption.string = "हाताम भाषाको चलचित्र मर्कूस ५ को एक दृश्य"
        for selector in (".languages",".highlights",".reading-links"):
            group=doc.select_one(selector)
            a=group.select_one('a[href^="/ne/nepali"]') if group else None
            if a:
                group.insert(0,a.extract())
        doc.select_one(".hero-actions .button")["href"]="/ne/nepali"
        doc.select_one(".hero-actions .button").string="नेपाली चलचित्र हेर्नुहोस् →"
    if slug=="nepali":
        doc.select_one(".library-title").append(parse('<a class="ne-cast" href="/ne/characters?film=nepali-mark-7">मर्कूस ७ का पात्रहरूलाई चिनौँ र सुनौँ →</a>'))
    for tag in doc.select("script[src]"):
        if tag["src"] in ["/playback.js","/hatam-sample/reader.js","/regions.js","/nepali/demo.js"]:
            tag["src"]="/ne/"+tag["src"].split("/")[-1]
    title=doc.h1.get_text(" ",strip=True)
    doc.title.string=title+" | Heart Language Media"
    description=doc.select_one('meta[name="description"]')
    if description:
        description["content"]=COPY["films"].get(slug,INFO.get(slug,title))
    return doc


def stage(site, source=None):
    """Use a separate draft site. Later runs reuse its exact recorded MP3s."""
    ne=site/"ne"
    ne.mkdir(exist_ok=True)
    audio=clips(site,source)
    for name in ("listen.js","library.js","language.js","ne.css"):
        shutil.copyfile(HERE/name,site/name)
    for name in ("playback.js","hatam-sample/reader.js","regions.js","nepali/demo.js"):
        data=(site/name).read_text("utf8")
        for en,translated in COPY["controls"].items():
            data=data.replace("'"+en+"'","'"+translated+"'")
        data=data.replace("'hatam-sample/","'/hatam-sample/").replace("'regions-data.json'","'/regions-data.json'")
        (ne/Path(name).name).write_text(data,"utf8")
    lib=Library(site,"")
    lib.root="/ne/"
    lib.lang="ne"
    pages=sorted(site.glob("*.html"))
    routes={"/" if f.stem=="index" else "/"+f.stem for f in pages}
    sitemap=site/"sitemap.xml"
    xml=sitemap.read_text("utf8")
    translations = []
    for file in pages:
        slug=file.stem
        for locale,base in [("en",file),("id",site/"id"/file.name)]:
            doc=parse(base.read_text("utf8"))
            picker(doc,slug,locale)
            profiles(doc,slug,audio)
            base.write_text(str(doc),"utf8")
            if locale=="en":
                if copy := doc.select_one('meta[name="hlm-ne"]'):
                    translations.append(dict(slug=slug, ne=json.loads(copy["content"])))
                result=localize(doc,slug,routes,lib,audio)
                (ne/file.name).write_text(str(result),"utf8")
        loc=ORIGIN+"/ne/"+("" if slug=="index" else slug)
        if "<loc>"+loc+"</loc>" not in xml:
            xml=xml.replace("</urlset>",f"  <url><loc>{loc}</loc></url>\n</urlset>")
    sitemap.write_text(xml,"utf8")
    if translations:
        if __package__:
            from .chapter_card import finish_nepali
        else:
            from chapter_card import finish_nepali
        for recipe in translations:
            finish_nepali(site, recipe)
