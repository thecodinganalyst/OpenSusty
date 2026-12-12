import unittest
import json
import base64
from urllib.error import HTTPError
from dataclasses import asdict
from lease import Lease, claim
from lease_store import GitHubLeaseStore, decode_state

class FakeAPI:
    def __init__(self):
        self.head = "a" * 40
        self.state = Lease()
        self.pending = None
        self.race = False
        self.calls = []
    def __call__(self, method, path, body=None):
        self.calls.append((method, path, body))
        if path.startswith("ref/"):
            return {"object": {"sha": self.head}}
        if method == "GET" and path.startswith("commits/"):
            return {"tree": {"sha": "tree"}}
        if method == "GET" and path.startswith("trees/"):
            return {"truncated": False, "tree": [{"path": "lease.json", "type": "blob", "mode": "100644", "sha": "blob"}]}
        if method == "GET" and path.startswith("blobs/"):
            raw = json.dumps(asdict(self.state)).encode()
            return {"encoding": "base64", "size": len(raw), "content": base64.b64encode(raw).decode()}
        if method == "POST" and path == "trees":
            self.pending = decode_state(json.loads(body["tree"][0]["content"]))
            return {"sha": "newtree"}
        if method == "POST" and path == "commits":
            assert body["parents"] == [self.head]
            return {"sha": "b" * 40}
        if method == "PATCH":
            assert body["force"] is False
            if self.race:
                self.head = "c" * 40
                raise HTTPError("", 422, "non-fast-forward", {}, None)
            self.head = body["sha"]
            self.state = self.pending
            return {"object": {"sha": self.head}}
        raise AssertionError(path)

class StoreTest(unittest.TestCase):
    def test_claim(self):
        api = FakeAPI()
        store = GitHubLeaseStore(api)
        self.assertEqual(claim(store, "manual", 1, 10, 30).generation, 1)
        self.assertEqual(store.read()[1].owner, "manual")
        self.assertIsNone(claim(store, "scheduled", 2, 11, 30))
    def test_race(self):
        api = FakeAPI()
        api.race = True
        self.assertIsNone(claim(GitHubLeaseStore(api), "manual", 1, 10, 30))
    def test_stale_revision(self):
        api = FakeAPI()
        self.assertFalse(GitHubLeaseStore(api).compare_and_swap("d"*40, Lease()))
        self.assertTrue(all(c[0] == "GET" for c in api.calls))
    def test_invalid_state(self):
        for raw in [dict(generation=-1, owner=None, task=None, expires=0),
                    dict(generation=1, owner=None, task=1, expires=0)]:
            with self.assertRaises(ValueError):
                decode_state(raw)
