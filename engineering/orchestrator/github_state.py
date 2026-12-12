"""Read-only GitHub snapshot adapter; reviewed policy is supplied separately."""
import json
import os
import re
import sys
from urllib.request import Request, urlopen
from controller import select

def pages(repo, resource, token):
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repo):
        raise ValueError("invalid repository")
    for page in range(1, 101):
        url = f"https://api.github.com/repos/{repo}/{resource}?state=all&per_page=100&page={page}"
        request = Request(url, headers={"Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28"})
        with urlopen(request, timeout=20) as response:
            batch = json.load(response)
        if not isinstance(batch, list) or len(batch) > 100:
            raise ValueError("invalid page")
        yield from batch
        if len(batch) < 100:
            return
    raise ValueError("pagination limit")

def snapshot(policy, issues, pulls):
    if not isinstance(policy, dict) or policy.get("hold") is not False:
        return {"complete": False}
    approved = policy.get("approved")
    completed = policy.get("completed")
    if not isinstance(approved, dict) or not isinstance(completed, list):
        return {"complete": False}
    records = {}
    active = []
    for item in issues:
        if "pull_request" in item:
            continue
        n = item["number"]
        if type(n) is not int or n in records or item["state"] not in ("open", "closed"):
            raise ValueError("invalid issue identity")
        records[n] = item
        labels = {label["name"] for label in item["labels"]}
        if item["state"] == "open" and labels & {"autonomy:active", "autonomy:hold"}:
            active.append(n)
    seen = set()
    for pr in pulls:
        n = pr["number"]
        if type(n) is not int or n in seen or pr["state"] not in ("open", "closed"):
            raise ValueError("invalid PR state")
        seen.add(n)
        if pr["state"] == "open":
            active.append(n)
    verified = [n for n in completed if n in records and records[n]["state"] == "closed"
                and records[n].get("state_reason") == "completed"]
    candidates = []
    for n, item in records.items():
        if item["state"] != "open" or str(n) not in approved:
            continue
        meta = approved[str(n)]
        labels = {label["name"] for label in item["labels"]}
        assignees = item["assignees"]
        if not isinstance(assignees, list):
            raise ValueError("unknown ownership")
        candidates.append(dict(meta, number=n, approved=True,
            ready="autonomy:ready" in labels and not labels & {"autonomy:blocked", "autonomy:review"},
            hold="autonomy:hold" in labels, owner="assigned" if assignees else None))
    return dict(complete=True, hold=False, active_work=active, completed=verified, issues=candidates)

def run(policy, repo, token, fetch=pages):
    try:
        if not token:
            return {"status": "blocked", "reason": "missing credential"}
        return select(snapshot(policy, list(fetch(repo, "issues", token)), list(fetch(repo, "pulls", token))))
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        return {"status": "blocked", "reason": "unavailable or invalid repository state"}

if __name__ == "__main__":
    try:
        result = run(json.load(sys.stdin), os.environ.get("GITHUB_REPOSITORY", ""),
                     os.environ.get("GITHUB_TOKEN", ""))
    except (ValueError, OSError):
        result = {"status": "blocked", "reason": "invalid policy"}
    print(json.dumps(result, sort_keys=True))
    sys.exit(2 if result["status"] == "blocked" else 0)
