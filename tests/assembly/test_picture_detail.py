import unittest

import numpy as np

from scripts.picture_detail import ShotReview, framing_flags, reused_frames, finale_flags


class PictureTests(unittest.TestCase):
    def test_finale_requires_motion_and_actual_music_in_the_export(self):
        cue = np.tile([.01, -.01, .02, -.02], 300)
        silent = cue * 0
        motion = [3] * 23
        for duration, changes, bus, mix in [
            (2, [3], cue, cue), (12, [0]*23, cue, cue),
            (12, motion, silent, cue), (12, motion, cue, silent),
            (12, motion, cue, np.roll(cue, 1)), (12, motion, [], cue),
            (12, motion, cue, np.r_[silent[:400], cue[400:]])
        ]:
            self.assertTrue(finale_flags(duration, changes, bus, mix, 100))
        self.assertEqual(finale_flags(12, motion, cue, cue * .6, 100), [])

    def test_soft_reference_does_not_mask_local_articulation_loss(self):
        texture = np.indices((32, 32)).sum(axis=0).astype(np.uint8) % 2 * 12
        for levels, expected in [([0, 1, 1, 0, 1, 1, 1], [3]), ([1]*7, [])]:
            check = ShotReview(texture * 0, 1)
            for level in levels:
                check.observe(texture * level)
            self.assertEqual(check.finish(len(levels))["detailDipFrames"], expected)

    def test_listener_take_does_not_restart_across_edits(self):
        spans = [('a', 0, 60), ('a', 0, 146), ('b', 0, 60), ('a', 146, 165)]
        self.assertEqual(reused_frames(spans), [(0, 1, 0, 60)])
        self.assertEqual(reused_frames(spans[1:]), [])
        with self.assertRaises(ValueError):
            reused_frames([('a', 5, 5)])

    def test_abrupt_change_reports_destination_frame_without_uint_wrap(self):
        for levels, expected in [([232, 231, 230, 12, 11, 10], [3]),
                                 ([0, 16, 32, 48, 64, 80], []),
                                 ([0, 1, 2, 8, 9], [])]:
            check = ShotReview(None, 1)
            for level in levels:
                check.observe(np.full((8, 8), level, np.uint8))
            result = check.finish(len(levels))
            self.assertEqual(result["abruptFrames"], expected)
            self.assertEqual("inspect-abrupt-change" in result["flags"], bool(expected))

    def test_scale_and_cadence(self):
        self.assertEqual(framing_flags(1.1), [])
        self.assertEqual(framing_flags(720/1080), [])
        self.assertEqual(len(framing_flags(1112/704, 2)), 2)
        with self.assertRaises(ValueError):
            framing_flags(float("nan"))

    def test_reviews_between_endpoints(self):
        sharp = np.indices((48, 60)).sum(axis=0).astype(np.uint8) % 2 * 220
        check = ShotReview(sharp, 1)
        for y in [sharp, sharp//2, sharp*0, sharp, sharp]:
            check.observe(y)
        result = check.finish(5)
        self.assertEqual(result["weakestFrame"], 2)
        self.assertIn("compare-softest-frame", result["flags"])
        self.assertEqual(result["repeatedFrames"], [4])
        with self.assertRaises(ValueError):
            check.finish(6)
        with self.assertRaises(ValueError):
            check.observe(sharp[1:])

    def test_absent_reference_is_explicit(self):
        check = ShotReview(None, 1)
        check.observe(np.zeros((5, 5), np.uint8))
        self.assertIn("missing-or-flat-reference", check.finish(1)["flags"])
