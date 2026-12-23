import unittest

from scripts.read_along_timing import reading_span, reading_windows


def row(start, end, shift):
    return dict(sourceStartMs=start, sourceEndMs=end,
                startMs=start+shift, endMs=end+shift)


class ReadingTimeTests(unittest.TestCase):
    audio = [row(0, 4470, 6500), row(4470, 6000, 13500), row(6000, 8000, 13500)]
    titles = [dict(frame=266, frames=162)]

    def test_panel_and_highlight_respect_both_pause_edges(self):
        windows = reading_windows(self.audio, self.titles, 24)
        self.assertEqual(len(windows), 2)
        self.assertEqual(reading_span(windows, 0, 4470, 24, 420, 360), (156, 263))
        self.assertEqual(reading_span(windows, 4470, 5000, 24, 105), (432, 444))
        self.assertEqual(reading_span(windows, 5500, 6500, 24), (456, 480))
        with self.assertRaisesRegex(ValueError, "crosses"):
            reading_span(windows, 4400, 5000, 24)

    def test_even_one_frame_of_overlap_blocks_export(self):
        for frame in (262, 432):
            with self.assertRaisesRegex(ValueError, "Heading overlaps"):
                reading_windows(self.audio, [dict(frame=frame, frames=1)], 24)

    def test_untitled_breaks_and_multiple_offsets(self):
        windows = reading_windows(self.audio + [row(8000, 9000, 19000)], [], 30)
        self.assertEqual(reading_span(windows, 8000, 9000, 30, 420, 360), (810, 840))
        with self.assertRaises(ValueError):
            reading_span(windows, 7000, 9000, 30)
