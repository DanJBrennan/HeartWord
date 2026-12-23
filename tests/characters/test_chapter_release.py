import http.client
import json
from pathlib import Path
import tempfile
import threading
import unittest
from unittest.mock import patch
from urllib.parse import urlencode

from scripts import chapter_release as release, chapter_review as review
from scripts.chapter_release import git, phrase, publish


class EditionRelease(unittest.TestCase):
    def test_shared_audio_and_clock(self):
        def card(slug):
            return dict(slug=slug, poster="image.jpg", files=[], captions="burned-in")
        main = card("hatam-mark-8")
        alt = card("hatam-mark-8-read-along")
        main["editions"] = [alt]
        path = Path("recipe.json")
        original = (620, {"film": dict(height=720), "audio": dict(height=0)})
        video = {"reading": dict(height=720)}
        with patch.object(release, "inspect_media", side_effect=[original, (620,video.copy())]):
            cards = release.editions(path, main)
        self.assertEqual(set(cards[alt["slug"]][1]), {"reading", "audio"})
        with patch.object(release, "inspect_media", side_effect=[original, (619,video)]):
            with self.assertRaisesRegex(ValueError, "clock"):
                release.editions(path, main)
        for bad in [card("hatam-mark-7-tb"), dict(alt, captions="interactive")]:
            with patch.object(release, "inspect_media", return_value=original):
                with self.assertRaisesRegex(ValueError, "burned-in"):
                    release.editions(path, dict(main, editions=[bad]))


class ChapterRelease(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        folder = self.folder = Path(tmp.name)
        self.remote = (folder/"website.git").as_posix()
        git(folder,"init","--bare","-qb","main",self.remote)
        self.enterContext(patch.object(release,"REMOTE",self.remote))
        self.enterContext(patch.object(release,"check_github"))
        self.download = self.enterContext(patch.object(release,"verify_downloads"))
        repo = self.repo = folder/"candidate"
        repo.mkdir()
        git(repo,"init","-qb","main")
        git(repo,"config","user.name","Release test")
        git(repo,"config","user.email","test@example.invalid")
        git(repo,"remote","add","origin",self.remote)
        git(repo,"commit","--allow-empty","-qm","base")
        git(repo,"push","-q","origin","main")
        base = git(repo,"rev-parse","HEAD")
        (repo/"site").mkdir()
        self.page = repo/"site"/"hatam-mark-8.html"
        self.page.write_bytes(b"test")
        git(repo,"add","site")
        git(repo,"commit","-qm","candidate")
        private = folder/"private"
        private.mkdir()
        for name in review.REPORTS:
            (private/name).write_bytes(b"{}")
        self.video = folder/"hatam-mark-8-360p.mp4"
        self.video.write_bytes(b"12345")
        self.info = dict(base=base,commit=git(repo,"rev-parse","HEAD"),slug="hatam-mark-8",
            reports=release.files(private),hashes=release.files(repo/"site"),changed=[self.page.name],
            media={self.video.name:dict(path=str(self.video),size=5,sha256=release.digest(self.video))})
        (folder/"release.json").write_text(json.dumps(self.info))

    def approve(self):
        publish(self.folder,self.info,phrase(self.info))

    def tip(self):
        return git(self.remote,"rev-parse","main")

    def test_only_reviewed_child_is_pushed_once(self):
        with self.assertRaisesRegex(ValueError,"Approval"):
            publish(self.folder,self.info,"approve")
        self.download.side_effect=ValueError("wrong hosted file")
        with self.assertRaisesRegex(ValueError,"hosted"):
            self.approve()
        self.assertEqual(self.tip(), self.info["base"])
        self.download.side_effect=None
        self.approve()
        self.assertEqual(self.tip(), self.info["commit"])
        with self.assertRaisesRegex(ValueError,"main changed"):
            self.approve()

    def test_changes_invalidate_review(self):
        for file in [self.video,self.page,self.folder/"private"/review.REPORTS[0]]:
            original=file.read_bytes()
            file.write_bytes(b"changed")
            with self.assertRaises(ValueError):
                self.approve()
            file.write_bytes(original)
        self.download.assert_not_called()
        self.assertEqual(self.tip(),self.info["base"])

    def test_local_review(self):
        approved=threading.Event()
        route="/_review/token"
        handler=review.handler(self.folder,self.info,phrase(self.info),route,lambda p: approved.set())
        with review.ThreadingHTTPServer(("127.0.0.1",0),handler) as server:
            thread=threading.Thread(target=server.serve_forever,daemon=True)
            thread.start()
            try:
                client=http.client.HTTPConnection(*server.server_address,timeout=5)
                def request(path,body=None,**headers):
                    client.request("POST" if body else "GET",path,body,headers)
                    res=client.getresponse()
                    return res.status,res.read()
                client.request("GET",route)
                dashboard=client.getresponse()
                self.assertEqual(dashboard.getheader("Referrer-Policy"),"same-origin")
                self.assertIn(b"Approve and publish",dashboard.read())
                self.assertEqual(request("/release.json")[0],404)
                self.assertEqual(request("/_media/"+self.video.name,Range="bytes=2-3"),(206,b"34"))
                origin=f"http://127.0.0.1:{server.server_port}"
                headers={"Content-Type":"application/x-www-form-urlencoded"}
                body=urlencode({"approval":phrase(self.info),"check":[0,1,2]},doseq=True)
                self.assertEqual(request(route,body,**headers)[0],403)
                for form,host in [(body,"null"),(body,"https://example.com"),(body[:-8],origin),("approval=x",origin)]:
                    self.assertEqual(request(route,form,Origin=host,**headers)[0],403)
                self.assertFalse(approved.is_set())
                self.assertEqual(request(route,body,Origin=origin,**headers)[0],303)
                self.assertTrue(approved.wait(2))
                self.assertEqual(request(route,body,Origin=origin,**headers)[0],409)
            finally:
                server.shutdown()
                thread.join()
