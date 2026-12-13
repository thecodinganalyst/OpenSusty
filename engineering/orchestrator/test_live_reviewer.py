import unittest
from live_reviewer import assess

class Fake:
    def __init__(self):
        self.pr = {"state":"open","draft":False,"head":{"sha":"a"*40},
                   "base":{"sha":"b"*40},"user":{"id":1}}
        self.pending = {"users":[],"teams":[]}
        self.review = []
        self.nodes = []
        self.change = False
        self.calls = 0
    def __call__(self, path, **params):
        if path.endswith("/reviews"):
            return self.review
        if path.endswith("/requested_reviewers"):
            return self.pending
        return self.pr
    def threads_page(self, number, cursor):
        self.calls += 1
        return {"headRefOid":"c"*40 if self.change else "a"*40,
                "baseRefOid":"b"*40,"reviewThreads":{"nodes":self.nodes,
                "pageInfo":{"hasNextPage":False,"endCursor":None}}}

class LiveReviewerTest(unittest.TestCase):
    def setUp(self):
        self.api = Fake()
    def assess(self):
        return assess(self.api, 1, {"reviewer_id":2})
    def test_empty(self):
        self.assertEqual(self.assess()["status"],"observed")
    def test_pending(self):
        self.api.pending["users"] = [{"id":2}]
        self.assertTrue(self.assess()["pending"])
    def test_current(self):
        self.api.review = [{"id":3,"user":{"id":2},"commit_id":"a"*40,"state":"COMMENTED"}]
        self.assertEqual(self.assess()["current_review_ids"],[3])
    def test_thread(self):
        self.api.nodes = [{"id":"x","isResolved":False}]
        self.assertEqual(self.assess()["status"],"blocked")
    def test_revision(self):
        self.api.change = True
        self.assertEqual(self.assess()["status"],"blocked")
    def test_team(self):
        self.api.pending["teams"] = [{"id":3}]
        self.assertEqual(self.assess()["status"],"blocked")
    def test_duplicate_thread(self):
        self.api.nodes = [{"id":"x","isResolved":True}]*2
        self.assertEqual(self.assess()["status"],"blocked")
