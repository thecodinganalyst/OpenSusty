"""Hybrid guarded read-only selection; no dispatch or merge."""
import json
import os
from guarded_entry import run_guarded
from github_state import run
from lease_store import GitHubAPI, GitHubLeaseStore

def execute(store, repo, token, policy, selector=run):
    def work(lifecycle):
        if not isinstance(policy, dict) or policy.get("hold") is not False:
            return {"status": "blocked", "reason": "policy hold or invalid policy"}
        return selector(policy, repo, token)
    # Reserved synthetic task ID for synchronous selection only.
    return run_guarded(store, 2147483647, 600,
        work,
        lambda result: isinstance(result, dict) and result.get("status") in
        ("blocked", "idle", "selected"))

def main():
    with open("engineering/orchestrator/runtime-policy.json") as stream:
        policy = json.load(stream)
    repo = os.environ["GITHUB_REPOSITORY"]
    store = GitHubLeaseStore(GitHubAPI(repo, os.environ["APP_TOKEN"]))
    result = execute(store, repo, os.environ["GITHUB_TOKEN"], policy)
    print(json.dumps(result, sort_keys=True))
    if result["status"] != "completed":
        raise SystemExit(2)

if __name__ == "__main__":
    main()
