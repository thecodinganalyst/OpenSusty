"""Manual isolated probe; never dispatches work or touches operational lease."""
import os
import json
from dataclasses import asdict
from time import time, sleep
from lease import Lease
from lease_store import GitHubAPI, GitHubLeaseStore
from lease_lifecycle import Lifecycle, OwnershipLost, recover_verified

def require(value, message):
    if not value:
        raise RuntimeError(message)

def main():
    api = GitHubAPI(os.environ["REPO"], os.environ["APP_TOKEN"])
    store = GitHubLeaseStore(api)
    store.REF = "heads/engineering/lease-runtime-evidence-" + str(int(os.environ["RUN_ID"])) + "-" + str(int(os.environ["ATTEMPT"]))
    tree = api("POST", "trees", {"tree":[{"path":"lease.json","mode":"100644","type":"blob","content":json.dumps(asdict(Lease()))}]})
    commit = api("POST", "commits", {"message":"Isolated lease probe","tree":tree["sha"],"parents":[os.environ["BASE"]]})
    api("POST","refs",{"ref":"refs/"+store.REF,"sha":commit["sha"]})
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
    print("Isolated live lifecycle and recovery passed:",store.REF)

if __name__ == "__main__":
    main()
