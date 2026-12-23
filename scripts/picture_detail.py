"""Master-size picture triage. Inputs are the edit and corresponding reference regions.

Use a fresh ShotReview per placement, before any intentional reading layers.
Supply gray 8-bit arrays at output size. A change in composition can change
the score. No measurement here can approve a face or a performance.
"""
from math import isfinite

import numpy as np


def reused_frames(spans):
    """Report overlapping source frames across cuts, independent of crop.

    Supply (immutable source identity, first frame, exclusive end) in the
    original take's clock. Deliberate repeats still require review.
    """
    seen = {}
    overlaps = []
    for i, (source, start, end) in enumerate(spans):
        if not source or not 0 <= start < end:
            raise ValueError("Invalid source span")
        prior = seen.setdefault(source, [])
        for j, a, b in prior:
            lo, hi = max(start, a), min(end, b)
            if lo < hi:
                overlaps.append((j, i, lo, hi))
        prior.append((i, start, end))
    return overlaps


def framing_flags(scale, speed=1):
    """Scale is the largest actual output pixels per original source pixel."""
    if not all(isfinite(x) and x > 0 for x in (scale, speed)):
        raise ValueError("Invalid picture transform")
    flags = []
    if scale > 1.10:
        flags.append("enlarged-over-10-percent")
    if speed != 1:
        flags.append("check-retimed-motion")
    return flags


def detail_score(y):
    """Relative fine edge energy. Compare only matching framing and exposure."""
    if y.ndim != 2 or y.dtype != np.uint8 or min(y.shape) < 3:
        raise ValueError("Expected a gray 8-bit region at least three pixels across")
    a = y.astype(np.int16)
    x = a[1:-1, 1:-1]
    h = a[1:-1, 2:] - x
    v = a[2:, 1:-1] - x
    lap = h + v + a[1:-1, :-2] + a[:-2, 1:-1] - 2*x
    return float(np.abs(lap).mean() / (1 + np.abs(h).mean() + np.abs(v).mean()))


class ShotReview:
    def __init__(self, reference, scale, speed=1):
        self.flags = framing_flags(scale, speed)
        self.reference = None if reference is None else detail_score(reference)
        if not self.reference:
            self.flags.append("missing-or-flat-reference")
        self.shape = None if reference is None else reference.shape
        self.values = []
        self.previous = None
        self.repeats = []
        self.changes = []

    def observe(self, region):
        if self.shape is not None and region.shape != self.shape:
            raise ValueError("Region dimensions changed")
        value = detail_score(region)
        if self.previous is not None:
            change = np.abs(region.astype(np.int16) - self.previous).mean()
            self.changes.append(float(change))
            if not change:
                self.repeats.append(len(self.values))
        self.shape = region.shape
        self.previous = region.copy()
        self.values.append(value)

    def finish(self, expected_frames):
        if not self.values or len(self.values) != expected_frames:
            raise ValueError("Incomplete frame coverage")
        low = int(np.argmin(self.values))
        baseline = self.reference or self.values[0]
        flags = list(self.flags)
        if min(self.values) < .75 * baseline:
            flags.append("compare-softest-frame")
        if self.repeats:
            flags.append("inspect-repeated-frames")
        # Within one continuous take, locate isolated jumps relative to
        # nearby motion. Changing light or a fast gesture can also trigger it.
        jumps = []
        for i in range(1, len(self.changes)-1):
            neighbors = self.changes[max(0, i-3):i] + self.changes[i+1:i+4]
            if self.changes[i] > max(8, 3 * np.median(neighbors)):
                jumps.append(i+1)
        if jumps:
            flags.append("inspect-abrupt-change")
        # Find local losses even when the reference or opening frame is soft.
        # Report recoveries within the same view, excluding obvious cut edges.
        dips = []
        for i in range(3, len(self.values) - 3):
            if any(i-2 <= edge <= i+3 for edge in jumps):
                continue
            sides = min(np.median(self.values[i-3:i]), np.median(self.values[i+1:i+4]))
            if self.values[i] < .75 * sides:
                dips.append(i)
        if dips:
            flags.append("inspect-local-detail-loss")
        return dict(flags=flags, frames=len(self.values), weakestFrame=low,
                    detailDipFrames=dips,
                    abruptFrames=jumps,
                    reference=self.reference, repeatedFrames=self.repeats,
                    scores=[round(v, 5) for v in self.values])


def inspect_take(video, expected_frames, reference, regions, scale, speed=1):
    """Measure the rendered take against a reference framed to the same raster.

    Regions are named (x, y, width, height) boxes at master size. Use the
    whole path of a moving face. Report rather than auto-reject soft frames.
    """
    import cv2 as cv

    if not regions:
        raise ValueError("Supply at least one region")
    capture = cv.VideoCapture(str(video))
    try:
        if not capture.isOpened():
            raise ValueError(f"Cannot decode {video}")
        width, height = int(capture.get(3)), int(capture.get(4))
        if reference is not None and reference.shape != (height, width):
            raise ValueError("Reference must match the delivered raster")
        checks = {}
        for name, (x, y, w, h) in regions.items():
            if min(x, y) < 0 or min(w, h) < 3 or x+w > width or y+h > height:
                raise ValueError(f"Invalid region {name}")
            area = np.s_[y:y+h, x:x+w]
            patch = None if reference is None else reference[area]
            checks[name] = (area, ShotReview(patch, scale, speed))
        while True:
            ok, picture = capture.read()
            if not ok:
                break
            gray = cv.cvtColor(picture, cv.COLOR_BGR2GRAY)
            for area, check in checks.values():
                check.observe(gray[area])
        return {key: check.finish(expected_frames) for key, (_, check) in checks.items()}
    finally:
        capture.release()


if __name__ == "__main__":
    import argparse
    import json
    from pathlib import Path

    import cv2 as cv

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("reference", type=Path, help="Still with the final crop applied")
    parser.add_argument("--scale", required=True, type=float)
    parser.add_argument("--speed", default=1, type=float)
    parser.add_argument("--frames", required=True, type=int)
    parser.add_argument("--region", nargs=4, type=int, action="append", required=True,
                        metavar=("X", "Y", "WIDTH", "HEIGHT"))
    args = parser.parse_args()
    ref = cv.imread(str(args.reference), cv.IMREAD_GRAYSCALE)
    if ref is None:
        parser.error("Reference could not be decoded")
    boxes = {str(i): box for i, box in enumerate(args.region)}
    print(json.dumps(inspect_take(args.video, args.frames, ref, boxes, args.scale, args.speed)))
