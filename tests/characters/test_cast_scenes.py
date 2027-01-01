import json
import sqlite3
import unittest
from bs4 import BeautifulSoup
from scripts.cast_scenes import choose, attach, clock


class SceneLinks(unittest.TestCase):
    def test_mark_12_caption_editions_keep_all_cast_links(self):
        from scripts.cast_scenes import REVIEWED, SAME_CLOCK
        from scripts.cast_guides import label
        film = "hatam-mark-12"
        for suffix in ("-read-along", "-tb"):
            self.assertEqual(SAME_CLOCK[film + suffix], film)
        self.assertEqual(REVIEWED[film]["seconds"], 743)
        scenes = REVIEWED[film]["scenes"]
        people = [person for scene in scenes for person in scene["people"]]
        self.assertEqual(len(people), 26)
        self.assertEqual(len(set(people)), 26)
        self.assertTrue(all(16 <= scene["at"] < 711.28 for scene in scenes))
        for role in ("Vineyard owner", "Beloved son", "Lead tenant",
                     "First servant", "Second servant", "Third servant"):
            self.assertEqual(label(role + " (Mark 12 vineyard parable)", "Mark"), role)
            self.assertIn(role.lower().replace(" ", "-"), people)

    def test_hatam_mark_9_editions_share_the_approved_clock(self):
        from scripts.cast_scenes import REVIEWED, SAME_CLOCK
        for suffix in ("-read-along", "-tb"):
            film = SAME_CLOCK["hatam-mark-9" + suffix]
            self.assertEqual(film, "hatam-mark-9")
            clock_data = REVIEWED[film]
            self.assertEqual(clock_data["seconds"], 742)
            people = [p for scene in clock_data["scenes"] for p in scene["people"]]
            self.assertEqual(len(people), 17)
            self.assertEqual(len(set(people)), 17)
            self.assertTrue(all(0 <= scene["at"] < 706.71 for scene in clock_data["scenes"]))

    def setUp(self):
        self.db=sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.project=("test","acts",3)
        self.db.executescript("""
        CREATE TABLE projects(id,language,book,chapter);
        CREATE TABLE scenes(id,project_id);
        CREATE TABLE shots(id,scene_id,dialogue_character_id,verse_ref,framing);
        CREATE TABLE shot_characters(shot_id,character_id);
        CREATE TABLE chapter_renders(id,project_id,created_at,total_duration_ms);
        CREATE TABLE chapter_render_manifests(render_id,timeline_json);
        INSERT INTO projects VALUES (1,'test','acts',3);
        INSERT INTO scenes VALUES (1,1);
        INSERT INTO shots VALUES ('group',1,NULL,'Acts 3:1','wide'),('speech',1,'p','Acts 3:4','close-up');
        INSERT INTO shot_characters VALUES ('group','p'),('group','j'),('speech','p');
        INSERT INTO chapter_renders VALUES ('r',1,1,18000);
        """)
        self.db.execute("INSERT INTO chapter_render_manifests VALUES ('r',?)",(json.dumps([
            {"startMs":0,"endMs":2500,"shotId":None},
            {"startMs":2500,"endMs":9000,"shotId":"group"},
            {"startMs":12500,"endMs":16000,"shotId":"speech"},
            {"startMs":17000,"endMs":21000,"shotId":"speech"}]),))

    def test_new_chapter_prefers_rendered_speaker_and_marks_group(self):
        cues,_=choose(self.db,self.project,18)
        self.assertEqual(cues["p"]["at"],12.85)
        self.assertEqual(cues["p"]["verse"],"Acts 3:4")
        self.assertFalse(cues["p"]["group"])
        self.assertEqual(cues["j"]["at"],2.85)
        self.assertTrue(cues["j"]["group"])
        self.assertFalse(choose(self.db,("other","acts",3),18)[0])
        self.assertFalse(choose(self.db,self.project,42)[0])

    def test_missing_or_legacy_latest_edit_never_uses_an_older_cut(self):
        self.db.execute("INSERT INTO chapter_renders VALUES ('edited',1,2,18000)")
        self.assertFalse(choose(self.db,self.project,18)[0])
        self.db.execute("INSERT INTO chapter_render_manifests VALUES ('edited','{}')")
        self.assertFalse(choose(self.db,self.project,18)[0])

    def test_each_edition_targets_its_own_player_and_rebuilds_once(self):
        slug="test-acts-3-read-along"
        cues,_=choose(self.db,self.project,18)
        table={slug:dict(seconds=18,video="/clip.mp4",links={"person-peter":cues["p"]})}
        doc=BeautifulSoup('<head></head><video src="/clip.mp4" data-duration-seconds="18"></video>'
            '<div class="cast-person" id="person-peter"><profile-audio></profile-audio></div>',"html.parser")
        self.assertEqual(clock(doc),18)
        for _ in range(2):
            attach(doc,slug,"id",table)
        self.assertEqual(len(doc.select(".watch-person")),1)
        self.assertEqual(doc.a["href"],"/id/"+slug+"#watch-person-peter")
        self.assertEqual(doc.a["data-at"],"12.85")
        self.assertEqual(len(doc.select("script")),1)
        self.assertEqual(len(doc.select(".scene-context")),1)

    def test_directory_uses_story_identity(self):
        doc=BeautifulSoup('<head></head><template><div class="story" data-page="test-acts-3" '
            'data-profile="/ne/test-acts-3#person-john"><profile-audio></profile-audio></div></template>',"html.parser")
        attach(doc,"characters","ne",{"test-acts-3":{"links":{"person-john":{"at":65,"group":True}}}})
        self.assertEqual(doc.a["href"],"/ne/test-acts-3#watch-person-john")
        self.assertIn("1:05",doc.a.decode_contents())
        self.assertIn("समूह",doc.a.decode_contents())
