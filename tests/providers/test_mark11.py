"""No providers, credentials or real project databases are used."""

import io
import sqlite3
import tempfile
import unittest
import uuid
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import Mock, patch
from urllib.error import HTTPError

from scripts.packet import mark11 as m, vast, worker as w


def conflict():
    return HTTPError("test", 409, "capacity", {}, io.BytesIO())


class Handoff(unittest.TestCase):
    def test_renderer_failure_preserves_codes_without_raw_logs(self):
        channel, ftp = Mock(), Mock()
        channel.recv_exit_status.return_value = 137
        ftp.stat.return_value.st_size = 150
        ftp.open.return_value = io.BytesIO(b"secret-url Generating segment 3/3 Killed")
        state = dict(members=["a"], outputs={})
        with patch.object(m, "download"), self.assertRaisesRegex(w.Hold, "Incomplete batch"):
            m.monitor(ftp, channel, self.root, state)
        self.assertEqual(state["rendererExit"], 137)
        self.assertEqual(state["rendererFlags"], ["Killed"])
        self.assertEqual(state["rendererProgress"], ["Generating segment 3/3"])
        self.assertNotIn("secret", str(state))

    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.queue = dict(project="p", database=str(self.root / "test.sqlite"),
                          allowVast=True, engine="longcat", takes=[])
        self.ids = [str(uuid.uuid4()) for _ in range(3)]
        for key in self.ids:
            folder = self.root / ("packet-" + key)
            folder.mkdir()
            image = key.encode()
            (folder / "reference.png").write_bytes(image)
            (folder / "speech.wav").write_bytes(b"audio")
            w.save(folder / "request.json", dict(prompt=key, version="1.6",
                   reference=dict(sha256=w.sha(image)), source=dict(sha256=w.sha(b"audio"))))
            digest = w.sha((folder / "request.json").read_bytes())
            self.queue["takes"].append(dict(id=key, requestSha256=digest, warmSeconds=100, stepSeconds=5))
        self.packet = Mock(return_value={"instances": []})
        self.other = Mock(return_value={"instances": []})
        self.rent = self.enterContext(patch.object(w, "rent", side_effect=self.launch))
        self.fallback = self.enterContext(patch.object(vast, "rent", side_effect=self.launch))
        self.api = self.enterContext(patch.object(vast, "api", return_value=self.other))
        self.enterContext(patch.object(w, "arm"))
        self.removed = self.enterContext(patch.object(w, "wait_removed"))
        self.enterContext(patch.object(w, "options", return_value=dict(hourlyCents=75, limitCents=150)))
        self.enterContext(patch.object(vast, "quote", return_value=dict(seconds=4800, limitCents=350)))
        self.balance = self.enterContext(patch.object(m, "balance", side_effect=[900, 880, 700, 655]))
        self.book = self.enterContext(patch.object(m, "ledger"))
        self.renderer = self.enterContext(patch.object(w, "render", side_effect=self.finish))
        self.enterContext(patch.dict(m.os.environ, HEARTWORD_PACKET_ENCODER="gpu"))

    def launch(self, call, state, directory):
        state["instance"] = "one" if call is self.packet else 2
        w.save(directory / "owner.json", state)
        return {}

    def finish(self, connection, state, directory, files, monitor):
        for key in state["members"]:
            (directory / (key + ".mp4")).write_bytes(key.encode())
            state["outputs"][key] = w.sha(key.encode())

    def dispatch(self):
        m.run(self.root, self.queue, self.packet)
        return w.read(self.root / "results.json")

    def test_parallel_wallet(self):
        self.queue["chapter"] = 12
        with m.fleet(self.queue, "packet") as active:
            active["neighbor"] = dict(id="other", limitCents=150, overlap=False)
        self.packet.return_value = {"instances": [{"name":"neighbor", "id":"two"}]}
        self.assertEqual(list(self.dispatch()), self.ids)
        with m.fleet(self.queue, "packet") as active:
            self.assertEqual(list(active), ["neighbor"])
            self.assertTrue(active["neighbor"]["overlap"])
        receipt = w.read(next(self.root.glob("packet-run-*/receipt.json")))
        self.assertTrue(receipt["releaseVerified"] and receipt["settlementPending"])
        self.assertNotIn("costCents", receipt)
        self.assertEqual(self.book.call_count, 1)

    def test_unknown_owner_and_insufficient_shared_credit(self):
        self.queue["chapter"] = 15
        self.packet.return_value = {"instances": [{"name":"neighbor", "id":"two"}]}
        with self.assertRaises(w.Hold):
            self.dispatch()
        with m.fleet(self.queue, "packet") as active:
            active["neighbor"] = dict(id="other", limitCents=800, overlap=False)
        with self.assertRaises(w.Hold):
            self.dispatch()
        self.rent.assert_not_called()

    def test_parallel_vast_after_capacity(self):
        self.queue["chapter"] = 13
        self.rent.side_effect = HTTPError("", 409, "", {}, None)
        self.balance.side_effect = [900, 900, 900, 888]
        self.other.return_value = {"instances": [{"label":"neighbor","id":55}]}
        with m.fleet(self.queue, "vast") as active:
            active["neighbor"] = dict(id="other", limitCents=350, overlap=False)
        vast.quote.return_value["offer"] = {"id":12, "dph_total":1.6}
        self.assertEqual(list(self.dispatch()), self.ids)
        receipt = w.read(next(self.root.glob("vast-run-*/receipt.json")))
        self.assertTrue(receipt["settlementPending"])
        self.assertEqual(self.book.call_count, 3)

    def test_vast_offer_race_requotes_before_reserving(self):
        active = {"neighbor":dict(offerId=23, limitCents=100)}
        state = dict(provider="vast", engine="ltx", offer={"id":23}, started=100,
                     name="own", id="mine", limitCents=200)
        vast.quote.return_value = dict(offer={"id":24}, seconds=2700, limitCents=280)
        m.register(active, self.other, state)
        vast.quote.assert_called_once_with(self.other, "ltx", {23})
        self.assertEqual(active["own"]["offerId"], 24)
        self.assertEqual(active["own"]["limitCents"], 280)
        self.assertEqual(state["deadline"], 2800)

    def test_packet_success(self):
        self.assertEqual(list(self.dispatch()), self.ids)
        self.api.assert_not_called()
        self.assertEqual(self.book.call_count, 2)

    def test_capacity(self):
        self.rent.side_effect = conflict()
        self.balance.side_effect = [900, 900, 700, 655]
        self.assertTrue(all(r["provider"] == "vast" for r in self.dispatch().values()))
        self.fallback.assert_called_once()
        self.assertNotEqual(self.rent.call_args.args[1]["id"], self.fallback.call_args.args[1]["id"])

    def test_partial_recovery(self):
        def slow(connection, state, directory, files, monitor):
            if state["provider"] == "packet":
                first = self.ids[0]
                (directory / (first + ".mp4")).write_bytes(b"first")
                state["outputs"][first] = w.sha(b"first")
                raise m.ProjectedTimeout("slow")
            self.assertEqual(state["members"], self.ids[1:])
            self.assertEqual(files["0-reference.png"], self.ids[1].encode())
            self.assertNotIn("2-reference.png", files)
            self.finish(connection, state, directory, files, monitor)

        self.renderer.side_effect = slow
        self.assertEqual([r["provider"] for r in self.dispatch().values()], ["packet","vast","vast"])
        self.assertEqual(self.removed.call_count, 2)
        self.assertEqual([c.args[1] for c in self.book.call_args_list],
                         ["reserve","settle","reserve","settle"])

    def test_lost_launch_never_replayed(self):
        self.rent.side_effect = TimeoutError()
        with self.assertRaises(TimeoutError):
            self.dispatch()
        self.api.assert_not_called()
        self.book.assert_called_once()
        self.rent.assert_called_once()

    def test_release_uncertain(self):
        self.renderer.side_effect = m.ProjectedTimeout()
        self.removed.side_effect = w.Hold("release")
        with self.assertRaisesRegex(w.Hold, "release"):
            self.dispatch()
        self.api.assert_not_called()

    def test_confirmed_startup_timeout(self):
        def timeout(*args):
            self.launch(*args)
            raise w.StartupTimeout("timeout")
        self.rent.side_effect = timeout
        self.assertEqual(len(self.dispatch()), 3)
        self.fallback.assert_called_once()
        self.assertEqual(self.removed.call_count, 2)

    def test_conflict_with_live_instance_is_not_capacity(self):
        error = conflict()
        self.addCleanup(error.close)
        self.rent.side_effect = error
        self.packet.side_effect = [dict(instances=[]), dict(instances=[dict(id="live")])]
        with self.assertRaises(HTTPError):
            self.dispatch()
        self.api.assert_not_called()

    def test_unreported_charge(self):
        self.renderer.side_effect = m.ProjectedTimeout()
        self.balance.side_effect = [900, 900]
        with self.assertRaisesRegex(w.Hold, "debit"):
            self.dispatch()
        self.api.assert_not_called()

    def test_never_third_rental(self):
        self.renderer.side_effect = m.ProjectedTimeout()
        with self.assertRaisesRegex(w.Hold, "No further"):
            self.dispatch()
        self.assertEqual(self.renderer.call_count, 2)

    def test_corrupt_download(self):
        ftp = Mock()
        ftp.open.return_value = io.BytesIO(w.sha(b"right").encode())
        ftp.get.side_effect = lambda remote, local: Path(local).write_bytes(b"wrong")
        self.renderer.side_effect = lambda c, s, d, f, monitor: monitor(ftp, Mock())
        with self.assertRaisesRegex(w.Hold, "checksum"):
            self.dispatch()
        self.api.assert_not_called()
        self.assertFalse(list(self.root.rglob("*.mp4")))

    def test_changed_request_and_disabled_transfer(self):
        self.queue["allowVast"] = False
        with self.assertRaises(w.Hold):
            self.dispatch()
        self.queue["allowVast"] = True
        self.queue["takes"][0]["requestSha256"] = "changed"
        with self.assertRaises(w.Hold):
            self.dispatch()
        self.rent.assert_not_called()

    def test_budget_block_before_vast_launch(self):
        self.rent.side_effect = conflict()
        self.balance.side_effect = [900, 900, 700]
        self.book.side_effect = [None, None, w.Hold("budget")]
        with self.assertRaisesRegex(w.Hold, "budget"):
            self.dispatch()
        self.fallback.assert_not_called()

    def test_vast_ownership(self):
        state = dict(name="my-job", instance=42)
        for row in (dict(label="other", id=42), dict(label="my-job", id=9)):
            with self.assertRaises(w.Hold):
                vast.owned(Mock(return_value=dict(instances=[row])), state)

    def test_guard_requires_matching_identity_before_deletion(self):
        state = dict(name="mine", instance=42, deadline=0)
        w.save(self.root / "lease.json", state)
        api = Mock(side_effect=[dict(instances=[dict(label="mine", id=42)]),
                                {}, dict(instances=[])])
        with patch.object(vast.time, "sleep"):
            vast.watch(api, self.root, state)
        self.assertEqual(api.call_args_list[1].args, ("instances/42/", "DELETE", {"client_id":"me"}))
        self.assertTrue((self.root / "removed").exists())

    def test_slow_steps_must_threaten_deadline(self):
        slow = b"2/9 [00:34<01:59, 17.00s/it]\r3/9 [00:51<01:42, 17.00s/it]"
        self.assertTrue(m.slow_steps(slow, 5, 120))
        self.assertFalse(m.slow_steps(slow, 5, 600))
        self.assertFalse(m.slow_steps(slow, 10, 120))
        self.assertFalse(m.slow_steps(slow.replace(b"/9", b"/4"), 5, 61))
        self.assertFalse(m.slow_steps(slow.split(b"\r")[1], 5, 120))

    def test_real_monitor_transfers_once_and_hands_off_only_last_take(self):
        ftp = Mock()
        clock = [1000]
        def marker(name):
            i = int(name[0])
            if i >= min(2, (clock[0] - 1000)//300):
                raise FileNotFoundError()
            return io.BytesIO(w.sha(self.ids[i].encode()).encode())

        ftp.open.side_effect = marker
        ftp.get.side_effect = lambda name, local: Path(local).write_bytes(self.ids[int(name[0])].encode())
        channel = Mock()
        channel.exit_status_ready.return_value = False
        def simulate(connection, state, directory, files, monitor):
            if state["provider"] == "vast":
                self.assertEqual(state["members"], self.ids[2:])
                self.finish(connection, state, directory, files, monitor)
                return
            state["deadline"] = 1780
            with patch.object(m.time, "time", side_effect=lambda: clock[0]), \
                 patch.object(m.time, "sleep", side_effect=lambda _: clock.__setitem__(0, clock[0]+300)):
                monitor(ftp, channel)
        self.renderer.side_effect = simulate
        self.assertEqual(len(self.dispatch()), 3)
        self.assertEqual(ftp.get.call_count, 2)
        self.assertEqual(self.rent.call_args.args[1]["slowRatio"], 3)

    def test_ltx_keeps_seed_and_refreshes_only_download_links(self):
        self.queue["engine"] = "ltx"
        for row in self.queue["takes"]:
            path = self.root / ("packet-" + row["id"]) / "request.json"
            w.save(path, dict(prompt="scene", seed=123, sourceKeyframeSha256=w.sha(row["id"].encode())))
            row["requestSha256"] = w.sha(path.read_bytes())
        self.renderer.side_effect = [m.ProjectedTimeout(), w.Hold("stop")]
        with patch.object(w, "signed_models", side_effect=[b"first", b"second"]), \
             self.assertRaisesRegex(w.Hold, "stop"):
            self.dispatch()
        first, second = [c.args[3] for c in self.renderer.call_args_list]
        self.assertNotEqual(first["links"], second["links"])
        self.assertEqual(first["0-job.json"], second["0-job.json"])
        self.assertEqual(m.json.loads(second["0-job.json"])["seed"], 123)


class VastContract(unittest.TestCase):
    def test_quote_includes_transfer_and_shutdown(self):
        offer = dict(id=1, host_id=2, gpu_name="RTX PRO 6000 S", verification="verified",
                     cpu_arch="amd64", direct_port_count=1, cpu_ram=98000, inet_down=2000,
                     reliability=.99, cuda_max_good=12.8, dph_total=1.5, inet_up_cost=.005,
                     inet_down_cost=.005, num_gpus=1, gpu_ram=96000, disk_space=200)
        risky = dict(offer, id=3, dph_total=.5, inet_down_cost=.006)
        call = Mock(return_value=dict(offers=[risky, offer]))
        result = vast.quote(call, "longcat")
        self.assertEqual(result["offer"]["id"], 1)
        self.assertEqual(result["limitCents"], 330)
        with patch.dict(m.os.environ, {"HEARTWORD_MARK11_EXCLUDE_VAST_HOST": "2"}):
            with self.assertRaises(w.Hold):
                vast.quote(call, "ltx")
            call.return_value = dict(offers=[risky, offer, dict(offer, id=4, host_id=5, dph_total=1.6)])
            self.assertEqual(vast.quote(call, "ltx")["offer"]["id"], 4)
        call.return_value = dict(offers=[risky])
        with self.assertRaises(w.Hold):
            vast.quote(call, "ltx")

    def test_launch_attaches_ephemeral_public_key(self):
        call = Mock(side_effect=[dict(new_contract=42), dict(instances=[
            dict(id=42, label="mine", host_id=2, gpu_name="gpu", public_ipaddr="192.0.2.1",
                 actual_status="running", ports={"22/tcp":[dict(HostPort=2222)]})]), {}])
        state = dict(name="mine", offer=dict(id=123, host_id=2, gpu_name="gpu"), started=m.time.time())
        paramiko = Mock()
        key = paramiko.RSAKey.generate.return_value
        key.get_name.return_value = "ssh-rsa"
        key.get_base64.return_value = "public"
        with tempfile.TemporaryDirectory() as root, patch.dict(m.sys.modules, paramiko=paramiko):
            connection = vast.rent(call, state, Path(root))
            self.assertIs(connection["pkey"], key)
            self.assertEqual(call.call_args.args, ("instances/42/ssh/", "POST", {"ssh_key":"ssh-rsa public"}))
            self.assertNotIn("pkey", w.read(Path(root) / "lease.json"))


class FilmLedger(unittest.TestCase):
    def test_inventory_shares_limit_backoff_and_expires(self):
        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / "inventory.json"
            request = Mock(side_effect=[HTTPError("",429,"",{},None),
                                        {"instances":[{"id":3,"label":"hw","private":"omit"}]},
                                        {"instances":[]}])
            now = [100.]
            with patch.object(vast.time, "time", side_effect=lambda:now[0]), patch.object(
                    vast.time, "sleep", side_effect=lambda delay:now.__setitem__(0,now[0]+delay)):
                self.assertEqual(vast.inventory(request,path)["instances"], [{"id":3,"label":"hw"}])
                self.assertGreaterEqual(now[0],120.)
                self.assertEqual(len(vast.inventory(request,path)["instances"]),1)
                self.assertEqual(request.call_count,2)
                now[0]+=7
                self.assertEqual(vast.inventory(request,path)["instances"],[])
                self.assertNotIn("private",path.read_text())

    def test_lease_rename_retries_only_the_local_write(self):
        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / "lease.json"
            original = Path.replace
            attempts = []

            def replace(tmp, target):
                attempts.append(target)
                if len(attempts) == 1:
                    raise PermissionError()
                return original(tmp, target)

            with patch.object(Path, "replace", replace):
                w.save(path, {"instance":"one"})
            self.assertEqual(attempts, [path, path])
            self.assertEqual(w.read(path), {"instance":"one"})

    def test_chapter_opt_in(self):
        self.assertEqual(m.chapter_number({}), 11)
        self.assertEqual(m.chapter_number({"chapter": 12}), 12)
        self.assertEqual(m.chapter_number({"chapter": 13}), 13)
        self.assertEqual(m.chapter_number({"chapter": 14}), 14)
        for chapter in (None, "12", 12.0, True, "13", 13.0, "14", 14.0, "15", 16):
            with self.assertRaises(w.Hold):
                m.chapter_number({"chapter": chapter})

    def test_real_project_gate(self):
        for chapter in (11, 12, 13, 14, 15):
            with self.subTest(chapter=chapter):
                self.check_project_gate(chapter)

    def check_project_gate(self, chapter):
        with tempfile.TemporaryDirectory() as root:
            path = str(Path(root) / "film.sqlite")
            queue = dict(database=path, project="p", chapter=chapter)
            db = sqlite3.connect(path)
            try:
                db.executescript(Path("src/db/schema.sql").read_text("utf-8"))
                db.execute("INSERT INTO projects(id,language,book,chapter,created_at,updated_at) "
                           "VALUES ('p','hatam','mark',?,1,1)", (chapter,))
                budget = dict(unknownCostFingerprint=w.sha(b"[]"),
                              input=dict(unreportedUpperBoundUsd=70, outstandingUpperBoundUsd=1))
                db.execute("INSERT INTO edit_commands VALUES ('b','p',1,'reconcile_avatar_budget',?,'b',1,0)",
                           (m.json.dumps(budget),))
                db.commit()
                first = dict(id="one", provider="packet", members=["a"], limitCents=150)
                second = dict(id="two", provider="vast", members=["a"], limitCents=350)
                db.execute("PRAGMA journal_mode=PERSIST")
                with self.assertRaises(w.Hold):
                    m.ledger(dict(queue, chapter=chapter % 3 + 11), "reserve", first)
                if chapter in (13, 14, 15):
                    # Two controllers race for the same take under distinct lease IDs.
                    def claim(attempt):
                        try:
                            m.ledger(queue, "reserve", attempt)
                            return attempt
                        except w.Hold:
                            return None

                    with ThreadPoolExecutor(max_workers=2) as pool:
                        outcomes = list(pool.map(claim, [first, dict(first, id="racing")]))
                    self.assertEqual(outcomes.count(None), 1)
                    first = next(result for result in outcomes if result)
                else:
                    m.ledger(queue, "reserve", first)
                self.assertEqual(db.execute("SELECT command_type FROM edit_commands WHERE idempotency_key=?",
                                            (f"mark{chapter}:p:packet:a",)).fetchone(), (f"claim_mark{chapter}_take",))
                self.assertTrue(Path(path + "-journal").exists())
                with self.assertRaises(w.Hold):
                    m.ledger(queue, "reserve", second)
                m.ledger(queue, "settle", dict(first, costCents=50))
                with self.assertRaises(w.Hold):
                    m.ledger(queue, "reserve", dict(first, id="duplicate"))
                m.ledger(queue, "reserve", second)
                m.ledger(queue, "settle", dict(second, costCents=60))
                self.assertAlmostEqual(db.execute("SELECT SUM(amount_usd) FROM cost_ledger_entries").fetchone()[0], 1.1)
                # A manually reconciled partial batch permits one unchanged retry
                # of missing work, even when the input position changes.
                digest = w.sha(b"same")
                inputs = {str(i)+"-"+name: digest for i in range(2)
                          for name in ("reference.png", "job.json", "speech.wav")}
                partial = dict(first, id="partial", engine="longcat", beforeCents=1000,
                               members=["done", "missing"], inputs=inputs,
                               takes=[dict(id=k, requestSha256=digest) for k in ("done", "missing")])
                m.ledger(queue, "reserve", partial)
                retry = dict(partial, id="retry", members=["missing"], takes=partial["takes"][1:])
                with self.assertRaises(w.Hold):
                    m.ledger(queue, "reserve", retry)
                settled = dict(partial, instance="i-partial", finished=99, releaseVerified=True,
                               dashboardVerified=True, costCents=14, afterCents=986,
                               reason="held for reconciliation", outputs={"done":digest},
                               received={"done":90}, reviewedMissing=["missing"])
                for bad in (dict(reviewedMissing=["done"]), dict(afterCents=985),
                            dict(dashboardVerified=False), dict(releaseVerified=False)):
                    with self.assertRaises(w.Hold):
                        m.ledger(queue, "settle", dict(settled, **bad))
                m.ledger(queue, "settle", settled)
                for bad in (dict(members=["done"]), dict(inputs={**inputs, "0-speech.wav":w.sha(b"changed")}),
                            dict(takes=[dict(id="missing", requestSha256=w.sha(b"other"))])):
                    with self.assertRaises(w.Hold):
                        m.ledger(queue, "reserve", dict(retry, **bad))
                m.ledger(queue, "reserve", retry)
                with self.assertRaises(w.Hold):
                    m.ledger(queue, "reserve", dict(retry, id="twice"))
                m.ledger(queue, "settle", dict(retry, costCents=10))
                self.assertAlmostEqual(db.execute("SELECT SUM(amount_usd) FROM cost_ledger_entries").fetchone()[0], 1.34)
                absent = dict(partial, id="absent", members=["lost","other"],
                              takes=[dict(id=k, requestSha256=digest) for k in ("lost","other")])
                m.ledger(queue, "reserve", absent)
                confirmed = dict(absent, finished=99, releaseVerified=True, dashboardVerified=True,
                                 launchAbsentVerified=True, costCents=0, afterCents=1000,
                                 reason="held for reconciliation", outputs={}, received={}, reviewedMissing=["lost","other"])
                for bad in (dict(instance="late"), dict(launchAbsentVerified=False), dict(dashboardVerified=False),
                            dict(costCents=1, afterCents=999), dict(received={"lost": 1}), dict(reviewedMissing=[])):
                    with self.assertRaises(w.Hold):
                        m.ledger(queue, "settle", dict(confirmed, **bad))
                m.ledger(queue, "settle", confirmed)
                with self.assertRaises(w.Hold):
                    m.ledger(queue, "reserve", dict(absent, id="new", inputs={k:w.sha(b"other") for k in inputs}))
                m.ledger(queue, "reserve", dict(absent, id="new"))
                with self.assertRaises(w.Hold):
                    m.ledger(queue, "reserve", dict(absent, id="again"))
                returned = dict(confirmed, id="new", instance="i-new", afterAbsentLaunch=True,
                                launchAbsentVerified=False, outputs={"other":digest}, received={"other":98},
                                costCents=30, afterCents=970, reviewedMissing=["lost"])
                for bad in (dict(afterAbsentLaunch=False), dict(reviewedMissing=["other"]),
                            dict(outputs={"unrelated":digest}), dict(dashboardVerified=False)):
                    with self.assertRaises(w.Hold):
                        m.ledger(queue, "settle", dict(returned, **bad))
                m.ledger(queue, "settle", returned)
                isolated = dict(absent, id="solo", members=["lost"], takes=absent["takes"][:1])
                with self.assertRaises(w.Hold):
                    m.ledger(queue, "reserve", dict(isolated, inputs={k:w.sha(b"change") for k in inputs}))
                m.ledger(queue, "reserve", isolated)
                with self.assertRaises(w.Hold):
                    m.ledger(queue, "reserve", dict(isolated, id="again"))
                if chapter == 12:
                    for take in ("collision", "removed", "unassigned"):
                        original = dict(first, id=take, provider="vast", engine="longcat", limitCents=5,
                                        started=20, offer={"id":123}, name="hw-"+take, members=[take],
                                        inputs=inputs, takes=[dict(id=take, requestSha256=digest)])
                        m.ledger(queue, "reserve", original)
                        evidence = (dict(launchAbsentVerified=True, competingLabel="hw-other",
                                         competingInstance=10, competingOffer=123) if take=="collision"
                                    else dict(instance=12, ownerInstance=12, releaseVerified=True))
                        held = dict(original, **evidence, outputs={}, received={}, finished=60,
                                    firstAbsentAt=65, lastAbsentAt=85, billingPending=True,
                                    reason="held for reconciliation", dashboardVerified=True, startupFailureVerified=True)
                        if take == "unassigned":
                            for field in evidence:
                                del held[field]
                            audit = dict(label=original["name"], offer=123, noOwnerOrUpload=True,
                                         watchdogArmed=True, totalRows=3, matchedOtherRows=3, labelMatches=0,
                                         through=370, evidenceSha256=digest, **{"from": 10})
                            held.update(launchAbsentVerified=True, lastAbsentAt=380, unassignedAudit=audit)
                            for bad in (dict(labelMatches=1), dict(matchedOtherRows=2), dict(through=61),
                                        dict(label="other"), dict(watchdogArmed=False), dict(noOwnerOrUpload=False)):
                                with self.assertRaises(w.Hold):
                                    m.ledger(queue, "review-startup", dict(held, unassignedAudit=dict(audit, **bad)))
                        for bad in (dict(connected=42), dict(costCents=0), dict(lastAbsentAt=70),
                                    dict(ownerInstance=99), dict(outputs={take:digest})):
                            with self.assertRaises(w.Hold):
                                m.ledger(queue,"review-startup",dict(held,**bad))
                        m.ledger(queue,"review-startup",held)
                        self.assertFalse(db.execute("SELECT 1 FROM cost_ledger_entries WHERE id=?",
                                                    ("mark12-gpu:vast:"+take,)).fetchone())
                        retry = dict(original, id=take+"next", provider="packet")
                        m.ledger(queue,"reserve",retry)
                        with self.assertRaises(w.Hold):
                            m.ledger(queue,"reserve",dict(retry,id=take+"again"))
                if chapter == 13:
                    ids = ["saved", "lost-vast"]
                    source = dict(partial, id="packet-first", members=ids, limitCents=5,
                                  takes=[dict(id=k, requestSha256=digest) for k in ids])
                    m.ledger(queue, "reserve", source)
                    m.ledger(queue, "settle", dict(source, costCents=0))
                    job = dict(source, id="interrupted", provider="vast", name="hw-partial", started=20)
                    m.ledger(queue, "reserve", job)
                    receipt = dict(job, connected=30, hostKeySha256=digest, finished=60,
                                   instance=111, ownerInstance=111, billingInstance=111,
                                   billedUsd=.023, costCents=3, reason="held for reconciliation",
                                   dashboardVerified=True, releaseVerified=True, returnedHashesVerified=True,
                                   outputs={"saved":digest}, received={"saved":50}, reviewedMissing=ids[1:])
                    for bad in (dict(reviewedMissing=ids), dict(received={}), dict(billingInstance=112),
                                dict(returnedHashesVerified=False), dict(releaseVerified=False), dict(inputs={})):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue, "settle", dict(receipt, **bad))
                    m.ledger(queue, "settle", receipt)
                    retry = dict(source, id="missing-only", members=ids[1:], takes=job["takes"][1:])
                    with self.assertRaises(w.Hold):
                        m.ledger(queue, "reserve", dict(source, id="returned-too"))
                    with self.assertRaises(w.Hold):
                        m.ledger(queue, "reserve", dict(retry, provider="vast"))
                    m.ledger(queue, "reserve", retry)
                    with self.assertRaises(w.Hold):
                        m.ledger(queue, "reserve", dict(retry, id="again"))
                    m.ledger(queue, "settle", dict(retry, costCents=0))
                    m.ledger(queue, "reserve", dict(retry, provider="vast", id="second-lease"))
                    timed = ["early", "slow"]
                    first_try = dict(source, id="paced", members=timed,
                                     takes=[dict(id=k, requestSha256=digest) for k in timed])
                    m.ledger(queue, "reserve", first_try)
                    m.ledger(queue, "settle", dict(first_try, costCents=0))
                    pace = dict(first_try, id="timed", provider="vast", name="hw-slow", started=20)
                    m.ledger(queue, "reserve", pace)
                    audit = dict(receipt, **pace, reason="Sustained slow steps project a timeout.",
                                 settlementPending=True, outputs={"early":digest}, received={"early":50},
                                 reviewedMissing=["slow"], renderStarts={"early":31, "slow":51})
                    for bad in (dict(renderStarts={}), dict(renderStarts={"slow":49}),
                                dict(renderStarts={"slow":61}), dict(settlementPending=False),
                                dict(reason="renderer error")):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue, "settle", dict(audit, **bad))
                    m.ledger(queue, "settle", audit)
                    with self.assertRaises(w.Hold):
                        m.ledger(queue, "reserve", dict(first_try, id="both"))
                    slow = dict(first_try, id="slow-only", members=["slow"], name="hw-slow-only",
                                started=80, takes=pace["takes"][1:])
                    m.ledger(queue, "reserve", slow)
                    timeout = dict(slow, finished=100, instance="i-slow", ownerInstance="i-slow",
                                   reason="held for reconciliation", error="TimeoutError", noUpload=True,
                                   releaseVerified=True, dashboardVerified=True, firstAbsentAt=101,
                                   lastAbsentAt=121, outputs={}, received={}, receiptSha256=digest, logSha256=digest)
                    fallback = dict(slow, provider="vast", id="slow-vast", started=130)
                    for bad in (dict(connected=90), dict(noUpload=False), dict(ownerInstance="i-other"),
                                dict(lastAbsentAt=104), dict(outputs={"slow":digest})):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue, "reserve", dict(fallback, packetTimeoutReview=dict(timeout, **bad)))
                    m.ledger(queue, "reserve", dict(fallback, packetTimeoutReview=timeout))
                    with self.assertRaises(w.Hold):
                        m.ledger(queue, "reserve", dict(fallback, id="repeat", packetTimeoutReview=timeout))
                    self.assertFalse(db.execute("SELECT 1 FROM cost_ledger_entries WHERE id=?",
                                                ("mark13-gpu:packet:slow-only",)).fetchone())
                    startup = dict(first, id="failed", provider="vast", engine="ltx", limitCents=5, started=20,
                                   name="hw-failed", members=["door"], inputs=inputs,
                                   takes=[dict(id="door", requestSha256=digest)])
                    m.ledger(queue, "reserve", startup)
                    proof = dict(startup, instance=234, ownerInstance=234, billingInstance=234,
                                 billedUsd=.002, costCents=1, outputs={}, received={}, finished=65,
                                 startupFailureVerified=True, releaseVerified=True, dashboardVerified=True)
                    for bad in (dict(connected=40), dict(ownerInstance=235), dict(costCents=0),
                                dict(outputs={"door":digest}), dict(releaseVerified=False)):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue, "settle", dict(proof, **bad))
                    m.ledger(queue, "settle", proof)
                    fresh = dict(startup, id="next", provider="packet")
                    with self.assertRaises(w.Hold):
                        m.ledger(queue, "reserve", dict(fresh, inputs={}))
                    m.ledger(queue, "reserve", fresh)
                    for bad in (dict(fresh,id="duplicate"), dict(startup,id="early")):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue, "reserve", bad)
                    m.ledger(queue, "settle", dict(fresh,costCents=0))
                    m.ledger(queue, "reserve", dict(startup,id="fallback"))
                    with self.assertRaises(w.Hold):
                        m.ledger(queue, "reserve", dict(startup,id="twice"))
                if chapter == 15:
                    lost = dict(partial, id="lost-channel", members=["first-render"], limitCents=5,
                                takes=[dict(id="first-render", requestSha256=digest)])
                    m.ledger(queue, "reserve", lost)
                    m.ledger(queue, "settle", dict(lost, costCents=0))
                    job = dict(lost, provider="vast", id="disconnected", started=20, name="hw-test")
                    m.ledger(queue, "reserve", job)
                    audit = dict(noLocalMedia=True, error="SSHException: Server connection dropped", logSha256=digest)
                    proof = dict(job, instance=111, ownerInstance=111, billingInstance=111, connected=30,
                                 hostKeySha256=digest, finished=60, renderStarts={"first-render":40},
                                 firstAbsentAt=70, lastAbsentAt=90, billedUsd=.023, costCents=3,
                                 reason="held for reconciliation", dashboardVerified=True, releaseVerified=True,
                                 outputs={}, received={}, reviewedMissing=job["members"], returnedHashesVerified=True,
                                 connectionLossAudit=audit)
                    for bad in (dict(connectionLossAudit=None), dict(lastAbsentAt=80), dict(renderStarts={}),
                                dict(connectionLossAudit=dict(audit, noLocalMedia=False)), dict(billingInstance=123),
                                dict(connectionLossAudit=dict(audit, error="RuntimeError")), dict(inputs={})):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue, "settle", dict(proof, **bad))
                    m.ledger(queue, "settle", proof)
                    m.ledger(queue, "reserve", dict(lost, id="channel-retry"))
                    with self.assertRaises(w.Hold):
                        m.ledger(queue, "reserve", dict(lost, id="channel-again"))
                    m.ledger(queue, "settle", dict(lost, id="channel-retry", costCents=0))
                    fallback = dict(job, id="no-contract", name="hw-unassigned", offer={"id": 71})
                    m.ledger(queue, "reserve", fallback)
                    check = dict(offer=71, label="hw-unassigned", noOwnerOrUpload=True, watchdogArmed=True,
                                 totalRows=4, matchedOtherRows=4, labelMatches=0, through=400, evidenceSha256=digest)
                    check["from"] = 10
                    report = dict(fallback, finished=90, firstAbsentAt=95, lastAbsentAt=420,
                                  billingPending=True, launchAbsentVerified=True, startupFailureVerified=True,
                                  dashboardVerified=True, reason="held for reconciliation", outputs={}, received={},
                                  unassignedAudit=check)
                    with self.assertRaises(w.Hold):
                        m.ledger(queue,"review-startup",dict(report,unassignedAudit=dict(check,matchedOtherRows=3)))
                    m.ledger(queue,"review-startup",report)
                    with self.assertRaises(w.Hold):
                        m.ledger(queue,"review-startup",report)
                    with self.assertRaises(w.Hold):
                        m.ledger(queue,"reserve",dict(fallback,id="skip-packet"))
                    m.ledger(queue,"reserve",dict(lost,id="recheck"))
                    with self.assertRaises(w.Hold):
                        m.ledger(queue,"reserve",dict(lost,id="duplicate-recheck"))
                    local = dict(lost,id="local",members=["not-sent"],takes=[dict(id="not-sent",requestSha256=digest)])
                    m.ledger(queue,"reserve",local)
                    evidence = dict(stage="ledger.reserve",cancelled=True,noOwnerOrTransfer=True,logLeaseId="local",
                                    logSha256=digest,inventorySha256=digest,firstAbsentAt=110,lastAbsentAt=130,firstBalanceCents=950)
                    receipt = dict(local,finished=90,launchAbsentVerified=True,releaseVerified=True,dashboardVerified=True,
                                   costCents=0,afterCents=950,outputs={},received={},reason="held for reconciliation",
                                   reviewedMissing=local["members"],cancelledBeforeRent=evidence)
                    for bad in (dict(stage="rent"),dict(firstAbsentAt=120),dict(logLeaseId="other")):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue,"settle",dict(receipt,cancelledBeforeRent=dict(evidence,**bad)))
                    m.ledger(queue,"settle",receipt)
                    m.ledger(queue,"reserve",dict(local,id="local-retry"))
                    denied = dict(local, id="none", limitCents=1, members=["empty"],
                                  takes=[dict(id="empty", requestSha256=digest)])
                    m.ledger(queue,"reserve",denied)
                    review = dict(id="none", reason="capacity", costCents=0, absent=True,
                                  cancelled=True, receiptSha256=digest, outputs={}, received={})
                    second = dict(denied,id="second",capacityReview=review)
                    with self.assertRaises(w.Hold):
                        m.ledger(queue,"reserve",second)
                    m.ledger(queue,"settle",dict(denied,costCents=0))
                    for bad in (dict(absent=False),dict(instance="late"),dict(outputs={"empty":digest})):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue,"reserve",dict(second,capacityReview=dict(review,**bad)))
                    with self.assertRaises(w.Hold):
                        m.ledger(queue,"reserve",dict(second,inputs={}))
                    m.ledger(queue,"reserve",second)
                    other = dict(denied,provider="vast",id="other-host")
                    for bad in (other,dict(second,id="third")):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue,"reserve",bad)
                    m.ledger(queue,"settle",dict(second,costCents=0))
                    m.ledger(queue,"reserve",other)
                    with self.assertRaises(w.Hold):
                        m.ledger(queue,"reserve",dict(second,id="duplicate"))
                    cold = dict(denied,id="cold",members=["offline"],takes=[dict(id="offline",requestSha256=digest)])
                    m.ledger(queue,"reserve",cold)
                    m.ledger(queue,"settle",dict(cold,costCents=0))
                    retry = dict(cold,id="stalled",name="hw-slow",started=10,capacityReview=dict(review,id="cold"))
                    m.ledger(queue,"reserve",retry)
                    evidence = dict(id="stalled",name="hw-slow",instance="i-slow",ownerInstance="i-slow",
                                    limitCents=1,releaseVerified=True,dashboardVerified=True,noUpload=True,
                                    error="TimeoutError",reason="held for reconciliation",outputs={},received={},
                                    logSha256=digest,receiptSha256=digest,finished=20,firstAbsentAt=30,lastAbsentAt=50)
                    replacement = dict(cold,id="after-timeout",provider="vast",started=60,packetTimeoutReview=evidence)
                    for bad in (dict(noUpload=False),dict(connected=13),dict(ownerInstance="other"),
                                dict(lastAbsentAt=40),dict(received={"offline":digest}),dict(releaseVerified=False)):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue,"reserve",dict(replacement,packetTimeoutReview=dict(evidence,**bad)))
                    with self.assertRaises(w.Hold):
                        m.ledger(queue,"reserve",dict(replacement,inputs={}))
                    m.ledger(queue,"reserve",replacement)
                    with self.assertRaises(w.Hold):
                        m.ledger(queue,"reserve",dict(replacement,id="repeat"))
                    east = dict(denied,id="east",region=84,engine="ltx",gpu="rtx6000",members=["switch"],takes=[dict(id="switch",requestSha256=digest)])
                    m.ledger(queue,"reserve",east)
                    m.ledger(queue,"settle",dict(east,costCents=0))
                    again = dict(east,id="refused",capacityReview=dict(review,id="east"))
                    m.ledger(queue,"reserve",again)
                    west = dict(east,id="west",region=108,capacityReview=dict(review,id="refused"))
                    with self.assertRaises(w.Hold):
                        m.ledger(queue,"reserve",west)
                    m.ledger(queue,"settle",dict(again,costCents=0))
                    for bad in (dict(region=84),dict(inputs={}),dict(capacityReview=again["capacityReview"])):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue,"reserve",dict(west,**bad))
                    m.ledger(queue,"reserve",west)
                    for bad in (dict(west,id="west-again"),dict(east,id="parallel",provider="vast")):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue,"reserve",bad)
                    alternate = dict(east,id="alternate",region=99,gpu="a100",capacityReview=dict(review,id="west"))
                    with self.assertRaises(w.Hold):
                        m.ledger(queue,"reserve",alternate)
                    m.ledger(queue,"settle",dict(west,costCents=0))
                    for bad in (dict(region=108),dict(gpu="rtx6000"),dict(inputs={}),dict(capacityReview=review)):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue,"reserve",dict(alternate,**bad))
                    m.ledger(queue,"reserve",alternate)
                    for bad in (dict(alternate,id="another"),dict(east,id="conflict",provider="vast")):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue,"reserve",bad)
                    london = dict(east,engine="longcat",members=["dialogue"],takes=[dict(id="dialogue",requestSha256=digest)])
                    for event, region, prev in [("first-voice",84,None), ("second-voice",84,"first-voice"), ("uk5",99,"second-voice")]:
                        attempt = dict(london,id=event,region=region)
                        if prev:
                            attempt["capacityReview"] = dict(review,id=prev)
                        m.ledger(queue,"reserve",attempt)
                        m.ledger(queue,"settle",dict(attempt,costCents=0))
                    final = dict(london,id="london",region=108,capacityReview=dict(review,id="uk5"))
                    for bad in (dict(region=99),dict(gpu="a100"),dict(inputs={}),dict(capacityReview=review)):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue,"reserve",dict(final,**bad))
                    m.ledger(queue,"reserve",final)
                    for bad in (dict(final,id="dup"),dict(london,id="conflicting",provider="vast")):
                        with self.assertRaises(w.Hold):
                            m.ledger(queue,"reserve",bad)
                db.execute("UPDATE projects SET chapter=10")
                db.commit()
                with self.assertRaises(w.Hold):
                    m.ledger(queue, "reserve", dict(first, id="other", members=["b"]))
            finally:
                db.close()
