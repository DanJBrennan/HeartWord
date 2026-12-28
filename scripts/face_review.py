"""Per-person extension to picture_detail. Run once per uninterrupted shot.

python -m scripts.face_review TAKE.mp4 tracks.json [--repair NEW.mkv]
Tracks specify mouth center x,y at frame zero, width/height of a padded
lower-face patch, optional quiet donor frame and optional speaker name at
the top level. Use a background track named camera for moving cameras.
Split on occlusion, major rotation, speaker change or cuts. Review every
candidate visually. Output is lossless picture only, never a replacement mix.
"""
import argparse
import json
from pathlib import Path

import numpy as np

from scripts.picture_detail import ShotReview


def diagnose(centers, width, activity, voice=None, camera=None, resets=()):
    xy = np.asarray(centers, dtype=float)
    if camera is not None:
        xy = xy - np.asarray(camera)
    accel = np.linalg.norm(np.diff(xy, n=2, axis=0), axis=1) / width
    jumps = np.flatnonzero(accel > max(.12, 5 * np.median(accel))) + 1 if accel.size else []
    result = {"inspectMotion": [int(j) for j in jumps if j not in resets and j+1 not in resets]}
    if voice is not None:
        score = None
        pair = np.asarray([activity, voice], dtype=float)
        pair = pair[:, np.isfinite(pair).all(axis=0)]
        if pair.shape[1] >= 24 and np.std(pair, axis=1).min() > .1:
            score = float(np.corrcoef(pair)[0, 1])
        result.update(mouthCorrelation=score, inspectListener=score is not None and score > .55)
    return result


def region(frame, x, y, w, h):
    if x < 0 or y < 0 or x+w > frame.shape[1] or y+h > frame.shape[0]:
        raise ValueError("Track left frame. Split or re-anchor this shot.")
    return frame[y:y+h, x:x+w]


class Track:
    def __init__(self, first, box, scale, resets=None):
        self.resets = resets or {}
        self.x, self.y, self.w, self.h = box
        w, h = self.w, self.h
        if min(w, h) < 8:
            raise ValueError("Region too small")
        self.left, self.top = self.x-w//2, self.y-h
        self.anchor = region(first, self.left, self.top, w, 3*h//4)
        self.review = ShotReview(self.anchor, scale)
        self.centers, self.activity, self.uncertain = [], [], []
        self.reset_frames = []
        self.previous = None

    def observe(self, gray):
        import cv2 as cv
        w, h = self.w, self.h
        i = len(self.centers)
        if str(i) in self.resets:
            x, y = self.resets[str(i)]
            self.left, self.top = x-w//2, y-h
            self.anchor = region(gray, self.left, self.top, w, 3*h//4)
            self.reset_frames.append(i)
        radius = max(12, w//3)
        x, y = max(0, self.left-radius), max(0, self.top-radius)
        area = gray[y:self.top+self.anchor.shape[0]+radius, x:self.left+w+radius]
        _, confidence, _, (dx, dy) = cv.minMaxLoc(cv.matchTemplate(area, self.anchor, cv.TM_CCOEFF_NORMED))
        if confidence < .76 or self.anchor.std() < 3:
            self.uncertain.append(len(self.centers))
        self.left, self.top = x+dx, y+dy
        self.centers.append((self.left+w//2, self.top+h))
        self.review.observe(region(gray, self.left, self.top, w, self.anchor.shape[0]))
        mouth = region(gray, self.left+w//4, self.top+3*h//4, w//2, h//2).astype(float)
        if self.previous is not None:
            self.activity.append(float(np.abs(mouth-self.previous).mean()) if i not in self.reset_frames else np.nan)
        self.previous = mouth


def blend(target, donor):
    h, w = target.shape[:2]
    y, x = np.ogrid[:h, :w]
    radius = np.hypot((x+.5)*2/w-1, (y+.5)*2/h-1)
    alpha = np.clip((1-radius)*3, 0, 1)[..., None]
    target[:] = np.rint(target*(1-alpha)+donor*alpha)


def inspect(path, spec, output=None):
    import cv2 as cv
    cap = cv.VideoCapture(str(path))
    tracks, donors = {}, {}
    speaker = spec.get("speaker")
    if speaker is not None and speaker not in spec["boxes"]:
        raise ValueError("Missing speaker track")
    try:
        for i in range(spec["frames"]):
            ok, frame = cap.read()
            if not ok:
                raise ValueError("Short take")
            gray = cv.cvtColor(frame, cv.COLOR_BGR2GRAY)
            if not i:
                tracks = {k: Track(gray, box, spec.get("scale", 1), spec.get("resets", {}).get(k))
                          for k, box in spec["boxes"].items()}
            for name, track in tracks.items():
                track.observe(gray)
                if spec.get("donors", {}).get(name) == i:
                    donors[name] = frame.copy()
        if cap.read()[0]:
            raise ValueError("Unexpected extra frames")
        fps = cap.get(cv.CAP_PROP_FPS)
    finally:
        cap.release()
    if output:
        if not speaker or spec.get("group") or not donors or set(donors) != set(spec["donors"]):
            raise ValueError("Require a single speaker and valid listener donors")
        if any(k in (speaker, "camera") or tracks[k].uncertain or tracks[k].reset_frames for k in donors):
            raise ValueError("Protected or uncertain track")
        lead = tracks[speaker]
        for name in donors:
            t = tracks[name]
            for (x, y), (a, b) in zip(lead.centers, t.centers):
                if abs(x-a)*2 <= lead.w+t.w and abs(y-b)*2 <= lead.h+t.h:
                    raise ValueError("Listener overlaps speaker")
        if output.exists() or output.suffix != ".mkv":
            raise ValueError("Supply a new MKV")
        cap = cv.VideoCapture(str(path))
        writer = cv.VideoWriter(str(output), cv.VideoWriter_fourcc(*"FFV1"), fps, frame.shape[1::-1])
        try:
            if not writer.isOpened():
                raise ValueError("No FFV1 encoder")
            for i in range(spec["frames"]):
                ok, frame = cap.read()
                if not ok:
                    raise ValueError("Short second pass")
                for k, donor in donors.items():
                    t = tracks[k]
                    def patch(img, j):
                        x, y = t.centers[j]
                        return region(img, x-t.w//2, y-t.h//2, t.w, t.h)
                    blend(patch(frame, i), patch(donor, spec["donors"][k]))
                writer.write(frame)
        finally:
            cap.release()
            writer.release()
    camera = tracks["camera"].centers if "camera" in tracks else None
    report = {}
    for k, t in tracks.items():
        voice = tracks[speaker].activity if speaker and k not in (speaker, "camera") and not spec.get("group") else None
        report[k] = dict(t.review.finish(spec["frames"]), uncertain=t.uncertain, centers=t.centers,
                         resetFrames=t.reset_frames,
                         **diagnose(t.centers, t.w, t.activity, voice, camera,
                                    t.reset_frames + (tracks["camera"].reset_frames if camera else [])))
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("tracks", type=Path)
    parser.add_argument("--repair", type=Path)
    args = parser.parse_args()
    print(json.dumps(inspect(args.video, json.loads(args.tracks.read_text()), args.repair)))
