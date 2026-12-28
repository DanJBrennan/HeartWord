import unittest

import numpy as np

from scripts.face_review import blend, diagnose


class FaceReviewTests(unittest.TestCase):
    def test_camera_jump_and_person_jump_are_distinct(self):
        camera = np.zeros((30, 2))
        camera[10:] += 20
        centers = camera.copy()
        centers[22] += 18
        result = diagnose(centers, 64, np.zeros(29), camera=camera)
        self.assertEqual(result["inspectMotion"], [21, 22, 23])

    def test_listener_needs_repeated_evidence(self):
        motion = np.arange(60) % 5
        xy = np.zeros((61, 2))
        self.assertTrue(diagnose(xy, 64, motion, motion)["inspectListener"])
        for signal in [np.ones(60), motion[:10]]:
            self.assertIsNone(diagnose(xy, 64, signal, signal)["mouthCorrelation"])
        self.assertNotIn("mouthCorrelation", diagnose(xy, 64, motion))

    def test_feather_keeps_corners(self):
        target = np.zeros((32, 32, 3), dtype=np.uint8)
        blend(target, np.full_like(target, 120))
        self.assertTrue((target[16, 16] == 120).all())
        self.assertFalse(target[0, 0].any())

    def test_reanchoring_is_not_a_performance_change(self):
        xy = np.zeros((32, 2))
        xy[12:] += 30
        voice = np.arange(31.) % 4
        signal = voice.copy()
        signal[11] = np.nan
        result = diagnose(xy, 60, signal, voice, resets=[12])
        self.assertEqual(result["inspectMotion"], [])
        self.assertAlmostEqual(result["mouthCorrelation"], 1)
