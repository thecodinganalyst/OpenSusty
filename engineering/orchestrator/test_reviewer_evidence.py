import unittest
from reviewer_evidence import observe

class ReviewerEvidenceTest(unittest.TestCase):
    def setUp(self):
        self.policy = {"reviewer_id": 2}
        self.s = {"head": "a"*40, "base": "b"*40, "author_id": 1,
                  "complete": True, "stable": True, "threads": [],
                  "pending_reviewer_ids": [], "reviews": []}
    def review(self, head="a"*40, state="COMMENTED"):
        return {"id": 3, "reviewer_id": 2, "head": head, "state": state}
    def test_current_review_not_attestation(self):
        self.s["reviews"] = [self.review()]
        result = observe(self.policy, self.s)
        self.assertEqual(result["current_review_ids"], [3])
        self.assertFalse(result["semantic_review_verified"])
        self.assertFalse(result["dispatch_authorized"])
    def test_stale_review(self):
        self.s["reviews"] = [self.review("c"*40)]
        self.assertEqual(observe(self.policy, self.s)["current_review_ids"], [])
    def test_pending(self):
        self.s["pending_reviewer_ids"] = [2]
        self.assertTrue(observe(self.policy, self.s)["pending"])
    def test_self_review(self):
        self.policy["reviewer_id"] = 1
        self.assertEqual(observe(self.policy, self.s)["status"], "blocked")
    def test_threads(self):
        self.s["threads"] = [{"resolved": False}]
        self.assertEqual(observe(self.policy, self.s)["status"], "blocked")
    def test_incomplete(self):
        self.s["complete"] = False
        self.assertEqual(observe(self.policy, self.s)["status"], "blocked")
    def test_changes_requested(self):
        self.s["reviews"] = [self.review(state="CHANGES_REQUESTED")]
        self.assertEqual(observe(self.policy, self.s)["status"], "blocked")
    def test_duplicate(self):
        self.s["reviews"] = [self.review(), self.review()]
        self.assertEqual(observe(self.policy, self.s)["status"], "blocked")
