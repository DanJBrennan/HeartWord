"""Map source cues to the spaced edit. All frame ranges are half-open."""


def reading_windows(audio_map, titles, fps):
    """Merge adjacent dialogue placements, preserving every editorial pause."""
    if not audio_map or fps <= 0:
        raise ValueError("Missing audio map or invalid frame rate")
    runs = []
    for row in audio_map:
        s, e = row["sourceStartMs"], row["sourceEndMs"]
        a, b = row["startMs"], row["endMs"]
        if s < 0 or a < 0 or e <= s or e - s != b - a:
            raise ValueError("Reading requires unchanged source timing")
        if runs:
            if s != runs[-1][1] or a < runs[-1][3]:
                raise ValueError("Discontinuous source or overlapping placements")
            if a == runs[-1][3]:
                runs[-1][1], runs[-1][3] = e, b
                continue
        runs.append([s, e, a, b])
    windows = []
    for s, e, a, b in runs:
        # Reserve even the partial frames at either edge of a pause.
        first = (a * fps + 999) // 1000
        stop = b * fps // 1000
        if first >= stop:
            raise ValueError("No complete reading frame in source interval")
        windows.append(dict(sourceStartMs=s, sourceEndMs=e, offsetMs=a-s,
                            firstFrame=first, endExclusive=stop))
    previous = 0
    for title in sorted(titles, key=lambda t: t["frame"]):
        lo = title["frame"]
        hi = lo + title["frames"]
        if lo < previous or hi <= lo:
            raise ValueError("Invalid or overlapping heading intervals")
        if any(lo < w["endExclusive"] and hi > w["firstFrame"] for w in windows):
            raise ValueError(f"Heading overlaps a reading window at frame {lo}")
        previous = hi
    return windows


def reading_span(windows, start_ms, end_ms, fps, lead_ms=0, tail_ms=0):
    """Clamp display padding only. Split a crossing line between words upstream."""
    if end_ms <= start_ms or min(lead_ms, tail_ms) < 0:
        raise ValueError("Invalid reading cue")
    for w in windows:
        if w["sourceStartMs"] <= start_ms and end_ms <= w["sourceEndMs"]:
            offset = w["offsetMs"]
            first = round((start_ms + offset - lead_ms) * fps / 1000)
            stop = round((end_ms + offset + tail_ms) * fps / 1000)
            first = max(first, w["firstFrame"])
            stop = min(stop, w["endExclusive"])
            if first >= stop:
                raise ValueError("Cue needs timing review at frame resolution")
            return first, stop
    raise ValueError("Cue crosses a pause or lies outside the source")
