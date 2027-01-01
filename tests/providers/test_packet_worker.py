"""Offline tests. Never access a credential, SSH server or live Packet account."""

import io
import tempfile
import unittest
import uuid
from pathlib import Path
from unittest.mock import Mock, patch

from scripts.packet import worker as w


class PacketTests(unittest.TestCase):
    def setUp(self):
        root = tempfile.TemporaryDirectory()
        self.addCleanup(root.cleanup)
        self.id = str(uuid.uuid4())
        self.folder = Path(root.name) / ("packet-" + self.id)
        self.folder.mkdir()
        self.state = dict(
            name="hw-" + self.id.replace("-", "")[:20],
            engine="longcat",
            gpu="rtx6000",
            region=84,
            hourlyCents=76,
            limitCents=150,
            deadline=0,
        )
        self.vm = dict(name=self.state["name"], id="own", state="running")
        self.other = dict(self.vm, name="another-job", id="other")
        w.save(self.folder / "lease.json", self.state)

    @unittest.skipUnless(w.os.name == "nt", "Windows guard startup")
    def test_guard_can_arm_after_ten_seconds_on_windows(self):
        def late_arm(_):
            if wait.call_count == 125:
                (self.folder / "armed").touch()
        with patch.object(w.subprocess, "Popen"), patch.object(w.time, "sleep", side_effect=late_arm) as wait:
            w.arm(self.folder)
        self.assertEqual(wait.call_count, 125)

    def test_guard_must_confirm_before_provisioning(self):
        with patch.object(w.subprocess, "Popen"), patch.object(w.time, "sleep"):
            with self.assertRaisesRegex(w.Hold, "failed to arm"):
                w.arm(self.folder)

    def test_parallel_ltx_uses_available_packet_gpu(self):
        rtx = dict(id=w.PRODUCTS["rtx6000"], available=False, billingType="hourly",
                   gpuCount=1, diskGb=150, vramGb=96, pricePerHourCents=76, minimumCents=1)
        a100 = dict(rtx, id=w.PRODUCTS["a100"], available=True, pricePerHourCents=79)
        data = {"instances/launch-options":dict(regions=[dict(id=84), dict(id=99)],
                                                products=[rtx,a100]),
                "wallet":dict(balance_cents=500)}
        with patch.dict(w.os.environ, {}, clear=True):
            selected = w.options(data.get, "ltx", 75, parallel=True)
            self.assertEqual((selected["gpu"],selected["region"]), ("a100",99))
            self.assertEqual(w.options(data.get, "longcat", 150, parallel=True)["gpu"], "rtx6000")

    def test_rate_and_busy_account(self):
        item = dict(
            id=w.PRODUCTS["rtx6000"],
            billingType="hourly",
            gpuCount=1,
            diskGb=150,
            vramGb=96,
            pricePerHourCents=81,
            minimumCents=1,
        )
        data = {
            "instances/launch-options": dict(regions=[dict(id=84)], products=[item]),
            "instances": dict(instances=[self.other]),
        }
        with patch.dict(w.os.environ, {}, clear=True):
            with self.assertRaisesRegex(w.Hold, "rate"):
                w.options(data.get, "longcat", 150)
            item["pricePerHourCents"] = 76
            with self.assertRaisesRegex(w.Hold, "busy"):
                w.options(data.get, "longcat", 150)

    @patch.object(w.time, "sleep", return_value=None)
    def test_shutdown_after_lost_launch_response(self, sleep):
        api = Mock(
            side_effect=[
                TimeoutError(),
                dict(instances=[self.other, self.vm]),
                {},
                dict(instances=[self.other]),
            ]
        )
        w.watch(api, self.folder, self.state)
        self.assertTrue((self.folder / "removed").exists())
        self.assertEqual(
            [c.args for c in api.call_args_list if len(c.args) > 1],
            [("instances/own", "DELETE")],
        )

    def test_identity_mismatch(self):
        for instances in [[self.vm, self.vm], [self.vm]]:
            with self.assertRaises(w.Hold):
                w.find_owned(
                    Mock(return_value=dict(instances=instances)),
                    dict(self.state, instance="different"),
                )

    def test_payload_is_minimal_and_checks_the_speech(self):
        (self.folder / "reference.png").write_bytes(b"face")
        (self.folder / "speech.wav").write_bytes(b"line")
        w.save(
            self.folder / "request.json",
            dict(
                prompt="talk",
                version="1.6",
                source=dict(sha256=w.sha(b"line")),
                reference=dict(sha256=w.sha(b"face")),
                private="never send",
            ),
        )
        files = w.payload("longcat", self.folder)
        self.assertEqual(w.json.loads(files["job.json"]), {"prompt": "talk"})
        self.assertNotIn("request.json", files)
        (self.folder / "speech.wav").write_bytes(b"changed")
        with self.assertRaisesRegex(w.Hold, "speech changed"):
            w.payload("longcat", self.folder)

    def test_no_authorization_no_rental(self):
        (self.folder / "lease.json").unlink()
        w.save(self.folder / "request.json", {})
        api = Mock(side_effect=[dict(instances=[]), dict(balance_cents=300)])
        with (
            patch.object(w, "payload", return_value={}),
            patch.object(w.sys, "stdin", io.StringIO("")),
            patch.object(
                w.subprocess,
                "Popen",
                side_effect=lambda *a, **kw: (self.folder / "armed").touch(),
            ),
            patch.object(w, "emit"),
        ):
            with self.assertRaisesRegex(w.Hold, "authorized"):
                w.run(api, self.state, self.folder, self.id)
        self.assertEqual(api.call_count, 2)
        self.assertTrue((self.folder / "cancelled").exists())

    def test_no_repeat_launch_after_timeout(self):
        with patch.object(w, "emit"):
            api = Mock(side_effect=TimeoutError())
            with self.assertRaises(TimeoutError):
                w.rent(api, dict(self.state, id=self.id), self.folder)
            self.assertEqual(api.call_count, 1)
            self.assertEqual(api.call_args.args[-1], self.id)
            self.assertFalse((self.folder / "cancelled").exists())

    def test_failed_render_still_releases_the_known_rental(self):
        (self.folder / "lease.json").unlink()
        w.save(self.folder / "request.json", {})
        api = Mock(side_effect=[dict(instances=[]), dict(balance_cents=300)])

        def rent(call, state, directory):
            state["instance"] = "own"

        def confirm(directory):
            self.assertTrue((directory / "release").exists())

        with (
            patch.object(w, "payload", return_value={}),
            patch.object(w.sys, "stdin", io.StringIO("GO\n")),
            patch.object(
                w.subprocess,
                "Popen",
                side_effect=lambda *a, **kw: (self.folder / "armed").touch(),
            ),
            patch.object(w, "emit"),
            patch.object(w, "rent", side_effect=rent),
            patch.object(w, "render", side_effect=TimeoutError()),
            patch.object(w, "wait_removed", side_effect=confirm) as release,
        ):
            with self.assertRaises(TimeoutError):
                w.run(api, self.state, self.folder, self.id)
            release.assert_called_once_with(self.folder)
            self.assertFalse((self.folder / "packet.json").exists())
