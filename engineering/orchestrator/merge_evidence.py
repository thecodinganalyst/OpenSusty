"""Read-only GitHub evidence; never promotes unverified semantic gates."""
import json
import re
from urllib.request import Request, urlopen
from urllib.parse import urlencode
from merge_eligibility import evaluate, sha

class API:
    def __init__(self, repo, token):
        if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repo) or not token:
            raise ValueError("invalid configuration")
        self.root = "https://api.github.com/repos/" + repo + "/"
        self.token = token
    def __call__(self, path, **params):
        url = self.root + path + ("?" + urlencode(params) if params else "")
        req = Request(url, headers={"Authorization": "Bearer " + self.token,
            "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28"})
        with urlopen(req, timeout=20) as response:
            return json.load(response)

def pages(api, path, key=None):
    for page in range(1, 101):
        raw = api(path, per_page=100, page=page)
        batch = raw[key] if key else raw
        if not isinstance(batch, list) or len(batch) > 100:
            raise ValueError("invalid page")
        yield from batch
        if len(batch) < 100:
            return
    raise ValueError("pagination limit")

def collect(api, number, trusted_checks):
    if type(number) is not int or number <= 0:
        raise ValueError("invalid PR")
    path = f"pulls/{number}"
    pr = api(path)
    head, base = pr["head"]["sha"], pr["base"]["sha"]
    if not sha(head) or not sha(base) or pr["state"] != "open" or pr["draft"] is not False:
        raise ValueError("invalid PR state")
    files = list(pages(api, path + "/files"))
    if not files or len(files) != pr["changed_files"] or len(files) >= 3000:
        raise ValueError("incomplete inventory")
    paths = []
    for f in files:
        paths.append(f["filename"])
        if f["status"] == "renamed":
            paths.append(f["previous_filename"])
    runs = list(pages(api, f"commits/{head}/check-runs", "check_runs"))
    checks = {}
    for name, app_id in trusted_checks.items():
        matches = [c for c in runs if c["name"] == name and c["app"]["id"] == app_id]
        if len(matches) == 1:
            c = matches[0]
            if c["status"] == "completed" and c["head_sha"] == head:
                checks[name] = {"head": head, "conclusion": c["conclusion"]}
    reviews = list(pages(api, path + "/reviews"))
    latest = api(path)
    if latest != pr:
        raise ValueError("PR changed during collection")
    return {"head": head, "base": base, "paths": paths, "inventory_verified": True,
            "author": pr["user"]["login"], "checks": checks,
            "no_conflicts": pr["mergeable"] is True,
            "observed_reviews": [{"reviewer": r["user"]["login"], "state": r["state"],
                                  "head": r["commit_id"]} for r in reviews]}

def assess(api, number, trusted_checks):
    try:
        if not isinstance(trusted_checks, dict) or not trusted_checks or any(
            not isinstance(k, str) or not k.strip() or type(v) is not int or v <= 0
            for k, v in trusted_checks.items()):
            raise ValueError("missing trusted check policy")
        evidence = collect(api, number, trusted_checks)
        return {"evidence": evidence, "decision": evaluate(evidence, list(trusted_checks))}
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        return {"decision": {"status": "blocked", "reasons": ["unavailable or inconsistent evidence"],
                             "merge_authorized": False}}
