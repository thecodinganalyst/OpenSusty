"""Git data API lease store. Never initializes or force-updates a ref."""
import base64
import json
import re
from dataclasses import asdict
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from lease import Lease

class GitHubAPI:
    def __init__(self, repo, token):
        if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repo) or not token:
            raise ValueError("invalid repository or credential")
        self.root = "https://api.github.com/repos/" + repo + "/git/"
        self.token = token

    def __call__(self, method, path, body=None):
        req = Request(self.root + path, method=method,
            data=None if body is None else json.dumps(body).encode(),
            headers={"Authorization": "Bearer " + self.token,
                     "Accept": "application/vnd.github+json",
                     "Content-Type": "application/json",
                     "X-GitHub-Api-Version": "2022-11-28"})
        with urlopen(req, timeout=20) as response:
            return json.load(response)

def decode_state(raw):
    if set(raw) != {"generation", "owner", "task", "expires"}:
        raise ValueError("invalid state fields")
    g, o, t, e = (raw[k] for k in ("generation", "owner", "task", "expires"))
    if type(g) is not int or g < 0 or type(e) is not int or e < 0:
        raise ValueError("invalid generation or expiry")
    if o is None:
        if t is not None or e != 0:
            raise ValueError("invalid free lease")
    elif not isinstance(o, str) or not o.strip() or type(t) is not int or t <= 0 or e == 0 or g == 0:
        raise ValueError("invalid occupied lease")
    return Lease(**raw)

class GitHubLeaseStore:
    REF = "heads/orchestrator-state"

    def __init__(self, api):
        self.api = api

    def revision(self):
        sha = self.api("GET", "ref/" + self.REF)["object"]["sha"]
        if not re.fullmatch(r"[0-9a-f]{40}", sha):
            raise ValueError("invalid revision")
        return sha

    def read(self):
        sha = self.revision()
        commit = self.api("GET", "commits/" + sha)
        tree = self.api("GET", "trees/" + commit["tree"]["sha"])
        entries = tree["tree"]
        if tree.get("truncated") is not False or len(entries) != 1:
            raise ValueError("unexpected state tree")
        entry = entries[0]
        if entry["path"] != "lease.json" or entry["type"] != "blob" or entry["mode"] != "100644":
            raise ValueError("unexpected state entry")
        blob = self.api("GET", "blobs/" + entry["sha"])
        if blob["encoding"] != "base64" or blob["size"] > 4096:
            raise ValueError("invalid state blob")
        raw = json.loads(base64.b64decode(blob["content"]))
        return sha, decode_state(raw)

    def compare_and_swap(self, revision, proposed):
        decode_state(asdict(proposed))
        if self.revision() != revision:
            return False
        tree = self.api("POST", "trees", {"tree": [{"path": "lease.json",
            "mode": "100644", "type": "blob", "content": json.dumps(asdict(proposed), sort_keys=True)}]})
        commit = self.api("POST", "commits", {"message": "Advance orchestrator lease",
            "tree": tree["sha"], "parents": [revision]})
        try:
            result = self.api("PATCH", "refs/" + self.REF,
                              {"sha": commit["sha"], "force": False})
        except HTTPError as exc:
            if exc.code in (409, 422) and self.revision() != revision:
                return False
            raise
        if result["object"]["sha"] != commit["sha"]:
            raise RuntimeError("ambiguous ref update; reconcile")
        return True
