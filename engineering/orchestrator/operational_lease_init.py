"""One-time protected operational lease initialization; no dispatch."""
import os
import json
from dataclasses import asdict
from time import time, sleep
from urllib.error import HTTPError
from lease import Lease
from lease_store import GitHubAPI, GitHubLeaseStore
from lease_lifecycle import Lifecycle, OwnershipLost, recover_verified

def require(value, message):
    if not value:
        raise RuntimeError(message)

def main():
    api = GitHubAPI(os.environ["REPO"], os.environ["APP_TOKEN"])
    store = GitHubLeaseStore(api)
    normal = GitHubAPI(os.environ["REPO"], os.environ["NORMAL_TOKEN"])
    try:
        store.revision()
    except HTTPError as exc:
        require(exc.code == 404, "cannot establish absence")
    else:
        raise RuntimeError("Operational lease already exists; never reset")
    tree = api("POST", "trees", {"tree":[{"path":"lease.json","mode":"100644","type":"blob","content":json.dumps(asdict(Lease()))}]})
    # Independent state history must not inherit merge commits from main.
    commit = api("POST", "commits", {"message":"Operational lease genesis; source "+os.environ["BASE"],"tree":tree["sha"],"parents":[]})
    require(api("GET","commits/"+commit["sha"])["parents"] == [], "genesis must have no parents")
    def denied(method, path, body):
        try:
            normal(method, path, body)
        except HTTPError as exc:
            require(exc.code in (403,422), "unexpected denial status")
            print("Normal writer denied:", method, exc.code)
        else:
            raise RuntimeError("Unexpected normal writer success; stop")
    denied("POST","refs",{"ref":"refs/"+store.REF,"sha":commit["sha"]})
    try:
        api("POST","refs",{"ref":"refs/"+store.REF,"sha":commit["sha"]})
    except HTTPError as exc:
        print("Authorized creation failed:", exc.code, "request ID", exc.headers.get("X-GitHub-Request-Id","unavailable"))
        # Classify known rule terms without exposing arbitrary response content.
        body = exc.read().decode("utf-8", errors="replace").lower()
        print("Rule indicators:", [term for term in ("linear history","merge commit","rule violation","repository rule","restricted","reference update failed") if term in body])
        raise
    require(store.read() == (commit["sha"], Lease()), "initial readback mismatch")
    successor_commit = api("POST","commits",{"message":"Denied update probe","tree":tree["sha"],"parents":[commit["sha"]]})
    denied("PATCH","refs/"+store.REF,{"sha":successor_commit["sha"],"force":False})
    require(store.read() == (commit["sha"], Lease()), "unexpected mutation")
    first = Lifecycle(store)
    require(first.start(1,60),"claim failed")
    require(not Lifecycle(store).start(1,60),"duplicate claim")
    first.heartbeat(120)
    first.finish()
    abandoned = Lifecycle(store)
    require(abandoned.start(1,2),"second claim failed")
    revision, occupied = store.read()
    sleep(3)
    now = int(time())
    require(now >= occupied.expires,"expiry not reached")
    require(not Lifecycle(store).start(1,60),"expiry allowed takeover")
    require(not recover_verified(store,occupied.generation,now,stopped=False,reconciled=True),"unsafe recovery")
    # This synchronous probe never starts any external work; no dispatch to reconcile.
    require(store.read() == (revision,occupied),"unexpected external mutation")
    require(recover_verified(store,occupied.generation,now,stopped=True,reconciled=True),"recovery failed")
    try:
        abandoned.finish()
    except OwnershipLost:
        pass
    else:
        raise RuntimeError("stale owner accepted")
    successor = Lifecycle(store)
    require(successor.start(1,60),"successor claim failed")
    successor.finish()
    require(store.read()[1].owner is None,"lease not free")
    print("Protected operational lease initialized and lifecycle passed:",store.REF)

if __name__ == "__main__":
    main()
