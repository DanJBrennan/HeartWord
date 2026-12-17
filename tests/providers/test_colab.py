"""Offline Colab contract tests. Run in the optional bridge environment."""

import json
import os
import runpy
import sys
import tempfile
import unittest
import wave
import zipfile
from pathlib import Path
from unittest.mock import MagicMock, Mock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts" / "colab"))
import bridge as b
import bundle


class ColabTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.work = b.p = Path(temp.name)
        self.approval = patch.object(b, "authorized", return_value=True)
        self.approved = self.approval.start()
        self.addCleanup(self.approval.stop)
        self.clock = patch.object(b.time, "sleep")
        self.clock.start()
        self.addCleanup(self.clock.stop)

    def test_preflight_prefers_g4_and_rejects_competing_sessions(self):
        with (
            patch.object(b, "usage", return_value=(100, 0, 0)),
            patch.object(b, "inventory", return_value=[]) as inventory,
            patch.object(
                b,
                "get",
                return_value={
                    "runtimeSpecs": [
                        {
                            "eligible": True,
                            "key": {"accelerator": "A100", "shape": "SHAPE_HIGHMEM"},
                        },
                        {
                            "eligible": True,
                            "key": {"accelerator": "G4", "shape": "SHAPE_STANDARD"},
                        },
                    ]
                },
            ),
        ):
            self.assertEqual(
                b.preflight(10)[1],
                [("G4", "SHAPE_STANDARD"), ("A100", "SHAPE_HIGHMEM")],
            )
            with self.assertRaises(RuntimeError):
                b.preflight(101)
            inventory.return_value = ["runtimes/other"]
            with self.assertRaises(RuntimeError):
                b.preflight(10)

    def test_capacity_not_permission_error(self):
        resp = Mock(ok=True, status_code=200)
        resp.json.return_value = {"name": "operations/a"}
        with patch.object(b, "api", return_value=resp), patch.object(b, "get") as get:
            get.return_value = {
                "done": True,
                "error": {"code": 9, "details": [{"reason": "NO_RUNTIMES"}]},
            }
            self.assertEqual(
                b.allocate("runtimes/hw-a", "a", "G4", "SHAPE_STANDARD"), b.CAPACITY
            )
            get.return_value = {
                "done": True,
                "error": {"code": 7, "message": "consent required"},
            }
            self.assertEqual(
                b.allocate("runtimes/hw-b", "b", "G4", "SHAPE_STANDARD"), b.FAILED
            )

    def test_monitor_retries_telemetry_without_restarting_worker(self):
        for transient in (True, False):
            with (
                self.subTest(transient=transient),
                patch.object(b.subprocess, "Popen") as launch,
                patch.object(b, "inventory", return_value=["runtime"]),
                patch.object(b, "usage") as usage,
            ):
                worker = launch.return_value
                worker.wait.side_effect = [b.subprocess.TimeoutExpired("worker", 6), 0]
                worker.poll.return_value = 0 if transient else None
                usage.side_effect = [
                    TimeoutError(),
                    TimeoutError(),
                    (100, 13.1, 1) if transient else TimeoutError(),
                ]
                result = b.monitor(
                    "runtime", "id", "A100", 8, b.time.monotonic(), {}, 100, 10
                )
                launch.assert_called_once()
                self.assertEqual(usage.call_count, 3)
                self.assertEqual(result, 0 if transient else b.FAILED)
                self.assertEqual(worker.kill.called, not transient)

    def test_monitor_exception_after_allocation_holds_and_cleans(self):
        receipt = dict(startingCU=100, limitCU=10, attempts=[], estimatedCU=0)
        with (
            patch.object(b, "inventory", return_value=[]),
            patch.object(
                b, "usage", side_effect=[(100, 0, 0), (100, 13.1, 1), (99, 0, 0)]
            ),
            patch.object(b, "allocate", return_value=0),
            patch.object(b, "monitor", side_effect=TimeoutError()),
            patch.object(b, "clean") as clean,
        ):
            self.assertEqual(b.attempt("A100", "SHAPE_HIGHMEM", 9, receipt), b.FAILED)
            entry = json.loads((b.p / "usage.json").read_text())["attempts"][0]
            clean.assert_called_once_with(entry["runtime"])
            self.assertEqual(entry["status"], "held")

    def test_remote_timer_counts_real_allocation_and_upload_time(self):
        with patch.object(b.time, "monotonic", return_value=400):
            self.assertEqual(b.guard_seconds(9.49, 13.1, 385), 2582)
            self.assertEqual(b.guard_seconds(9.49, 13.1, 285), 2482)
            self.assertLess(b.guard_seconds(1, 20, 200), 0)

    def test_budget_and_loss_before_checkpoint_stop(self):
        with patch.object(b, "attempt", return_value=b.LOST) as attempt:
            b.dispatch(0.2, 100, [("G4", "SHAPE_STANDARD")])
            attempt.assert_not_called()
            b.dispatch(10, 100, [("G4", "SHAPE_STANDARD")])
            self.assertEqual(attempt.call_count, 1)

    def test_stale_plan_prevents_a_second_allocation(self):
        self.approved.side_effect = [True, False]
        with patch.object(b, "attempt", return_value=b.CAPACITY) as attempt:
            b.dispatch(10, 100, [("G4", "SHAPE_STANDARD"), ("A100", "SHAPE_HIGHMEM")])
            self.assertEqual(attempt.call_count, 1)

    def test_fallback_and_recovery_after_verified_shutdown(self):
        history = []

        def allocate(name, req, gpu, shape):
            history.append((gpu, name))
            return b.CAPACITY if gpu == "G4" else 0

        def monitor(name, req, gpu, remaining, started, entry, *args):
            entry["hardware"] = "NVIDIA A100-SXM4-80GB, 81920"
            if len(history) == 3:
                (b.p / "saved.json").write_text("{}")
                return b.LOST
            (b.p / "candidate.mp4").write_bytes(b"video")
            return 0

        with (
            patch.object(b, "allocate", side_effect=allocate),
            patch.object(b, "monitor", side_effect=monitor),
            patch.object(
                b, "clean", side_effect=lambda name: history.append(("delete", name))
            ),
            patch.object(b, "usage", return_value=(99, 0, 0)),
            patch.object(b, "inventory", return_value=[]),
        ):
            receipt = b.dispatch(
                10, 100, [("G4", "SHAPE_STANDARD"), ("A100", "SHAPE_HIGHMEM")]
            )
            self.assertEqual(receipt["recoveries"], 1)
            self.assertEqual(receipt["status"], "completed")
            self.assertEqual(
                [e[0] for e in history],
                ["G4", "delete", "A100", "delete", "A100", "delete"],
            )
            self.assertEqual(
                [e[1] for e in history[::2]], [e[1] for e in history[1::2]]
            )
            self.assertEqual(len(set(e[1] for e in history)), 3)

    def test_loaded_model_gets_independent_shot_inputs_and_state(self):
        root = self.work.resolve()
        self.addCleanup(os.chdir, Path.cwd())
        os.chdir(root)
        second = root / "second"
        second.mkdir()
        (root / "next").write_text(str(second))
        for job, seconds in [(root, 4), (second, 9)]:
            (job / "input.json").write_text(json.dumps({"prompt": job.name}))
            with wave.open(str(job / "speech.wav"), "wb") as f:
                f.setparams((1, 2, 48000, 0, "NONE", "NONE"))
                f.writeframes(bytes(96000 * seconds))
        state = Mock()
        calls = []

        def run_one(data, count):
            self.assertIsNone(state.audio)
            self.assertIsNone(state.state)
            calls.append((Path.cwd(), data["prompt"], count))
            state.audio = state.state = "previous tensors"

        demo = Mock()
        demo.generate.return_value = run_one
        with patch.dict(
            sys.modules,
            {
                "numpy": Mock(),
                "torch": MagicMock(),
                "hwstate": state,
                "run_demo_avatar_single_audio_to_video": demo,
            },
        ):
            runpy.run_path(str(bundle.REMOTE / "shot.py"))
        demo.generate.assert_called_once()
        self.assertEqual(calls, [(root, root.name, 2), (second, second.name, 3)])
        self.assertFalse((root / "next").exists())
        for job in (root, second):
            self.assertIn("HW rendered", (job / "render.log").read_text())

    def test_two_shots_share_one_runtime_and_one_limit(self):
        active = []

        def allocate(name, *args):
            active.append(name)
            return 0

        def monitor(name, req, gpu, remaining, start, entry, *args):
            entry["hardware"] = "NVIDIA A100-SXM4-80GB, 81920"
            (b.p / "candidate.mp4").write_bytes(b.p.name.encode())
            return 0

        root = self.work
        for rid in ["a", "b"]:
            job = root / "assets/generated/lip-sync" / ("colab-" + rid)
            job.mkdir(parents=True)
            (job / "request.json").write_text('{"limitCU":10}')
        with (
            patch.object(b, "bundle"),
            patch.object(b, "allocate", side_effect=allocate) as create,
            patch.object(b, "inventory", side_effect=lambda: active[:]),
            patch.object(
                b, "usage", side_effect=lambda: (99, 13.1, 1) if active else (99, 0, 0)
            ),
            patch.object(b, "clean", side_effect=active.remove) as delete,
            patch.object(b, "monitor", side_effect=monitor) as watch,
        ):
            b.batch(root, ["a", "b"], 10, 100, [("A100", "SHAPE_HIGHMEM")])
        create.assert_called_once()
        delete.assert_called_once()
        self.assertEqual(watch.call_args_list[1].args[3], 8.5)
        self.assertEqual([c.args[0] for c in self.approved.call_args_list], [0, 1])
        for rid in ["a", "b"]:
            job = root / "assets/generated/lip-sync" / ("colab-" + rid)
            self.assertEqual((job / "candidate.mp4").read_bytes(), rid.encode())
            receipt = json.loads((job / "colab.json").read_text())
            self.assertTrue(receipt["shutdownVerified"])
            self.assertEqual(receipt["attempts"][0]["reused"], rid == "b")

    def test_budget_or_authorization_stop_releases_warm_runtime(self):
        for case in ["budget", "stale", "unknown"]:
            root = self.work / case
            dirs = [
                root / "assets/generated/lip-sync" / ("colab-" + rid)
                for rid in ["a", "b"]
            ]
            for job in dirs:
                job.mkdir(parents=True)
                (job / "request.json").write_text('{"limitCU":10}')

            def dispatch(limit, baseline, choices, session):
                if session["index"] == 0:
                    (b.p / "candidate.mp4").write_bytes(b"first")
                    session.update(
                        name="owned",
                        gpu="A100",
                        shape="SHAPE_HIGHMEM",
                        rate=13.1,
                        since=b.time.monotonic(),
                    )
                    return dict(
                        status="completed",
                        endingCU=91 if case == "budget" else 99,
                        estimatedCU=1,
                    )
                if case == "unknown":
                    raise TimeoutError()
                return original(limit, baseline, choices, session)

            original = b.dispatch
            self.approved.return_value = False
            with (
                self.subTest(case=case),
                patch.object(b, "dispatch", side_effect=dispatch),
                patch.object(b, "bundle"),
                patch.object(b, "clean") as clean,
                patch.object(b, "idle_balance", return_value=91),
                patch.object(b, "attempt") as attempt,
            ):
                if case == "unknown":
                    with self.assertRaises(TimeoutError):
                        b.batch(root, ["a", "b"], 10, 100, [])
                else:
                    b.batch(root, ["a", "b"], 10, 100, [])
                attempt.assert_not_called()
                clean.assert_called_once_with("owned")
                self.assertEqual((dirs[0] / "candidate.mp4").read_bytes(), b"first")
                if case == "unknown":
                    self.assertFalse((dirs[1] / "colab.json").exists())
                else:
                    self.assertEqual(
                        json.loads((dirs[1] / "colab.json").read_text())["status"],
                        "held",
                    )

    def test_cleanup_failure_prevents_replacement(self):
        with (
            patch.object(b, "allocate", return_value=b.CAPACITY) as alloc,
            patch.object(b, "clean", side_effect=RuntimeError),
            patch.object(b, "inventory", return_value=[]),
            patch.object(b, "usage", return_value=(100, 0, 0)),
        ):
            with self.assertRaises(RuntimeError):
                b.dispatch(
                    10, 100, [("G4", "SHAPE_STANDARD"), ("A100", "SHAPE_HIGHMEM")]
                )
            self.assertEqual(alloc.call_count, 1)

    def test_checkpoint_roundtrip_and_replacement(self):
        # Run the real worker transfer loop with no network or GPU.
        (b.p / "job.zip").write_bytes(b"job")
        reports = []

        def report(status, data, events):
            return dict(
                status=status, sha=b.sha(data), size=len(data), count=1, events=events
            )

        first = report("checkpoint", b"checkpoint", ["HW finished 2"])
        final = report("output", b"candidate", ["HW finished 8"])
        uploaded = []

        def download(remote, local):
            if remote == "report.json":
                Path(local).write_text(json.dumps(reports.pop(0)))
            else:
                Path(local).write_bytes(b"checkpoint" if reports else b"candidate")

        def upload(local, remote):
            uploaded.append((remote, Path(local).read_bytes()))

        def execute(code, **opts):
            compile(code, "cell", "exec")
            return [
                dict(
                    output_type="stream", text=hw if "nvidia-smi" in code else "started"
                )
            ]

        with (
            patch.object(
                b,
                "get",
                return_value={
                    "runtimeSpec": {"accelerator": "A100"},
                    "connectionInfo": {"token": "fake", "url": "fake"},
                },
            ),
            patch.object(b, "usage", return_value=(100, 13.1, 1)),
            patch.object(b, "ColabRuntime") as kernel,
            patch("colab_cli.contents.ContentsClient") as files,
        ):
            kernel.return_value.execute_code.side_effect = execute
            files.return_value.upload.side_effect = upload
            files.return_value.download.side_effect = download
            hw = "NVIDIA A100-SXM4-40GB, 40960"
            self.assertEqual(b.worker("wrong", "a", "A100", 8), b.CAPACITY)
            self.assertEqual(uploaded, [])
            hw = "NVIDIA A100-SXM4-80GB, 81920"
            reports.extend([first, final])
            self.assertEqual(b.worker("original", "b", "A100", 8), 0)
            self.assertEqual((b.p / "candidate.mp4").read_bytes(), b"candidate")
            final["events"].insert(0, "HW restored 2")
            reports.append(final)
            self.assertEqual(b.worker("replacement", "c", "A100", 6), 0)
            self.assertIn(("part0.bin", b"checkpoint"), uploaded)
            (b.p / "job.zip").write_bytes(b"changed")
            with self.assertRaises((AssertionError, ValueError)):
                b.worker("stale", "d", "A100", 6)

    def test_prepared_bundle_contains_only_job_inputs(self):
        if not b.ARCHIVE.exists():
            self.skipTest("run --prepare first")
        job = self.work / "job"
        job.mkdir()
        (job / "reference.png").write_bytes(b"png")
        (job / "speech.wav").write_bytes(b"wav")
        (job / "request.json").write_text(
            json.dumps(
                dict(
                    reference={"sha256": b.sha(b"png")},
                    source={"sha256": b.sha(b"wav")},
                    prompt="hello",
                    secret="omit",
                )
            )
        )
        bundle.bundle(b.ARCHIVE, job, b.p)
        with zipfile.ZipFile(b.p / "job.zip") as z:
            self.assertNotIn("request.json", z.namelist())
            self.assertNotIn(b"omit", z.read("input.json"))
            self.assertIn(b"hwstate.bind", z.read(bundle.DEMO))
            self.assertIn(b"hwstate.end(i, self,", z.read(bundle.PIPE))
            self.assertIn(b"global_seed = 71", z.read(bundle.DEMO))
            self.assertEqual(
                set(json.loads(z.read("check.json"))),
                set(z.namelist()) - {"check.json"},
            )


if __name__ == "__main__":
    unittest.main()
