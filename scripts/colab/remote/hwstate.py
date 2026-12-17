import hashlib
import time
from pathlib import Path

import torch

state = None
audio = None


def bind(x):
    global state, audio
    if Path("resume.pt").exists():
        state = torch.load("resume.pt", map_location="cpu", weights_only=True)
        assert (
            state["job"] == hashlib.sha256(Path("check.json").read_bytes()).hexdigest()
        )
        assert state["audio"].shape == x.shape
        return state["audio"].to(x.device)
    audio = x.detach().cpu().clone()
    return x


def restore(pipe, x, ts, g, p, m):
    assert len(ts) == 8
    if state is None:
        return 0
    assert torch.equal(ts.cpu(), state["ts"]) and torch.equal(
        pipe.scheduler.sigmas.cpu(), state["sigmas"]
    )
    assert (
        state["step"] == 2
        and x.shape == state["x"].shape
        and x.dtype == state["x"].dtype
    )
    x.copy_(state["x"])
    p.copy_(state["p"])
    if m is not None:
        m.copy_(state["m"])
    g.set_state(state["g"])
    torch.set_rng_state(state["cpu"])
    torch.cuda.set_rng_state(state["cuda"])
    pipe.scheduler._step_index = state["step"]
    print("HW restored 2", flush=True)
    return 2


def end(i, pipe, x, ts, g, p, m):
    torch.cuda.synchronize()
    print("HW finished", i + 1, flush=True)
    if i != 1 or state is not None:
        return
    assert pipe.scheduler.step_index == 2
    torch.save(
        dict(
            job=hashlib.sha256(Path("check.json").read_bytes()).hexdigest(),
            step=2,
            x=x.detach().cpu().clone(),
            audio=audio,
            ts=ts.cpu(),
            sigmas=pipe.scheduler.sigmas.cpu(),
            g=g.get_state(),
            cuda=torch.cuda.get_rng_state(),
            cpu=torch.get_rng_state(),
            p=p.cpu(),
            m=m.cpu() if m is not None else None,
        ),
        "state.pt",
    )
    print("HW checkpoint ready", flush=True)
    for _ in range(360):
        if Path("ack").exists():
            return
        time.sleep(0.5)
    raise TimeoutError("checkpoint acknowledgement")
