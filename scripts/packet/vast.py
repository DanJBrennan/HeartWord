"""Vast adapter for the private Mark 11 queue, using the pilot's host filters."""

import math
import os
import time
from pathlib import Path
from urllib.error import HTTPError

from . import worker as w


def inventory(request, cache):
    # Controllers and watchdogs on this workstation share one short-lived
    # inventory. Never cache credentials or consume stale data on failure.
    for _ in range(240):
        try:
            with w.exclusive_controller(cache.with_suffix(".lock")):
                now = time.time()
                previous = w.read(cache) if cache.exists() else {}
                if 0 <= now - previous.get("at", 0) < 6:
                    return {"instances": previous["instances"]}
                if now < previous.get("retry", 0):
                    pass
                else:
                    try:
                        data = request("v1/instances/", "GET", None)
                    except HTTPError as error:
                        if error.code != 429:
                            raise
                        error.close()
                        w.save(cache, {"retry":time.time()+20})
                    else:
                        fields = ("id", "label", "actual_status", "host_id", "gpu_name",
                                  "public_ipaddr", "ports", "gpu_util")
                        rows = [{k:r[k] for k in fields if k in r} for r in data["instances"]]
                        w.save(cache, {"at":now, "instances":rows})
                        return {"instances":rows}
        except w.Hold as error:
            if str(error) != "Another Packet job is already in progress.":
                raise
        time.sleep(.5)
    raise w.Hold("Vast inventory unavailable after backoff.")


def api():
    key = (Path.home() / ".config/vastai/vast_api_key").read_text("utf-8-sig").strip()
    w.require(key.isalnum(), "Missing or invalid Vast credential.")
    request = w.api(key, "https://console.vast.ai/api/")

    def call(path, method="GET", body=None):
        if path == "instances/" and method == "GET":
            return inventory(request, Path.home() / ".config/vastai/heartword-inventory.json")
        version = "v1/" if path == "instances/" else "v0/"
        return request(version + path, method, body)

    return call


def credit(call):
    return float(call("users/current/")["credit"])


def quote(call, engine, claimed=()):
    excluded = os.getenv("HEARTWORD_MARK11_EXCLUDE_VAST_HOST", "").strip()
    w.require(not excluded or (excluded.isascii() and excluded.isdecimal()),
              "Expected one numeric Vast host ID.")
    query = dict(verified={"eq": True}, rentable={"eq": True}, rented={"eq": False},
                 num_gpus={"eq": 1}, gpu_ram={"gte": 90000}, disk_space={"gte": 155},
                 reliability={"gte": .98}, inet_down={"gte": 1800}, type="on-demand",
                 order=[["dph_total", "asc"]], allocated_storage=150, limit=100)
    offers = [
        r for r in call("bundles/", "POST", query)["offers"]
        if r["id"] not in claimed and (not excluded or r["host_id"] != int(excluded))
        and r["gpu_name"] in ("RTX PRO 6000 S", "RTX PRO 6000 WS")
        and r["num_gpus"] == 1 and r["gpu_ram"] >= 90000 and r["disk_space"] >= 155
        and r["verification"] == "verified" and r["cpu_arch"] == "amd64"
        and r["direct_port_count"] >= 1 and r["cpu_ram"] >= 94000
        and r["inet_down"] >= 1800 and r["reliability"] >= .98
        and r["cuda_max_good"] >= 12.8 and 0 < r["dph_total"] <= 1.85
        and 0 <= r["inet_up_cost"] <= .005 and 0 <= r["inet_down_cost"] <= .005
    ]
    w.require(offers, "No qualifying Vast host.")
    best = min(offers, key=lambda r: r["dph_total"] + 100 * r["inet_down_cost"])
    offer = {k: best[k] for k in ("id", "host_id", "gpu_name", "dph_total",
                                  "inet_up_cost", "inet_down_cost")}
    seconds = 4800 if engine == "longcat" else 2700
    # Include disk in the quote, ten minutes of teardown, and transfer headroom.
    bound = (seconds + 600) * offer["dph_total"] / 3600
    bound += 200 * offer["inet_down_cost"] + 10 * offer["inet_up_cost"]
    return dict(offer=offer, seconds=seconds, limitCents=math.ceil(bound * 100))


def owned(call, state):
    rows = [i for i in call("instances/")["instances"]
            if i.get("label") == state["name"] or i["id"] == state.get("instance")]
    if not rows:
        return None
    item = rows[0]
    w.require(len(rows) == 1 and item["label"] == state["name"]
              and type(item["id"]) is int and item["id"] > 0
              and item["id"] == state.get("instance", item["id"]),
              "Vast ownership ambiguous.")
    return item


def watch(call, directory, state):
    (directory / "armed").touch()
    seen = None
    while not (directory / "cancelled").exists():
        try:
            lease = w.read(directory / "lease.json")
            w.require(lease["name"] == state["name"], "Lease changed.")
            if "instance" in lease:
                state["instance"] = lease["instance"]
            item = owned(call, state)
            if item:
                seen = state["instance"] = item["id"]
                w.save(directory / "owner.json", state)
            if time.time() >= state["deadline"] or (directory / "release").exists():
                if item:
                    call(f"instances/{seen}/", "DELETE", {"client_id": "me"})
                elif seen and state["instance"] == seen:
                    (directory / "removed").touch()
                    return
                elif time.time() > state["deadline"] + 600:
                    return  # Never certify an unseen rental as removed.
        except Exception:
            pass  # Keep trying through transient network errors.
        time.sleep(8)


def rent(call, state, directory):
    import paramiko

    offer = state["offer"]
    reply = call(f"asks/{int(offer['id'])}/", "PUT", dict(
        client_id="me", image="nvidia/cuda:12.8.1-runtime-ubuntu24.04",
        disk=150, label=state["name"], runtype="ssh_direct", target_state="running"))
    instance = int(reply["new_contract"])
    w.require(instance > 0, "Missing Vast identity.")
    state["instance"] = instance
    w.save(directory / "lease.json", state)
    key = paramiko.RSAKey.generate(3072)
    while time.time() < state["started"] + 600:
        item = owned(call, state)
        if item and item.get("actual_status") == "running":
            w.require(item["host_id"] == offer["host_id"]
                      and item["gpu_name"] == offer["gpu_name"], "Vast host changed.")
            call(f"instances/{instance}/ssh/", "POST",
                 {"ssh_key": key.get_name() + " " + key.get_base64()})
            return dict(ip=item["public_ipaddr"], port=item["ports"]["22/tcp"][0]["HostPort"],
                        username="root", pkey=key)
        time.sleep(8)
    raise w.Hold("Vast startup timed out.")
