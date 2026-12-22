import concurrent.futures as cf
import hashlib
import json
import os
import pathlib
import sys
import time
import urllib.request

items = json.load(sys.stdin)
chunk = 1024**3


def get(x):
    p = pathlib.Path("model") / x["path"]
    if p.exists() and p.stat().st_size == x["size"]:
        return
    size = x["size"]

    def block(start):
        end = min(start + chunk, size)
        for _ in range(4):
            try:
                req = urllib.request.Request(
                    x["url"], headers={"Range": f"bytes={start}-{end - 1}"}
                )
                with urllib.request.urlopen(req, timeout=100) as resp:
                    if size > chunk:
                        assert resp.status == 206 and resp.headers[
                            "Content-Range"
                        ].startswith("bytes " + str(start) + "-")
                    off = start
                    while b := resp.read(4194304):
                        assert off + len(b) <= end
                        assert os.pwrite(fd, b, off) == len(b)
                        off += len(b)
                    assert off == end
                    return
            except Exception as e:
                print(type(e).__name__, getattr(e, "code", ""), start)
                time.sleep(2)
        raise RuntimeError(start)

    partial = p.with_suffix(".part")
    fd = os.open(partial, os.O_CREAT | os.O_TRUNC | os.O_RDWR, 0o600)
    with cf.ThreadPoolExecutor(5 if size > 10**10 else 1) as pool:
        list(pool.map(block, range(0, size, chunk)))
    os.close(fd)
    with partial.open("rb") as f:
        assert hashlib.file_digest(f, "sha256").hexdigest() == x["sha"]
    partial.rename(p)
    print(p, "verified")


with cf.ThreadPoolExecutor(3) as pool:
    list(pool.map(get, items))
print("DONE")
