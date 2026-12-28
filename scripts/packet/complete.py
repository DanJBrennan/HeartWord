"""Publish closed batch outputs atomically for incremental download."""

import hashlib
import json
from pathlib import Path


def take_prefixes():
    for prefix in json.loads(Path("batch.json").read_bytes()):
        Path(prefix + "started").touch()
        yield prefix


def publish(prefix):
    with Path(prefix + "candidate.mp4").open("rb") as stream:
        checksum = hashlib.file_digest(stream, "sha256").hexdigest()
    tmp = Path(prefix + "candidate.tmp")
    tmp.write_text(checksum)
    tmp.replace(prefix + "candidate.sha")
