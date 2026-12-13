import unittest
from review_dispatch import reserve

class Store:
    def __init__(self):
        self.records = {}
    def create_once(self, key, record):
        if key in self.records:
            return False
        self.records[key] = record
        return True

class ReviewDispatchTest(unittest.TestCase):
    def setUp(self):
        self.store = Store()
        self.policy = {"enabled":True,"hold":False,"provider":"test","additional_spend_cents":0}
        self.evidence = dict.fromkeys(("ci_verified","lease_valid","independent_identity_verified",
            "billing_fresh","hard_overage_stop_verified","actions_budget_verified",
            "no_pending_review","no_current_review"), True)
        self.evidence.update(head="a"*40,base="b"*40,remaining_included_units=10,maximum_review_units=2)
        self.obs = {"status":"observed","head":"a"*40,"base":"b"*40,"pending":False,"current_review_ids":[]}
    def run_reserve(self):
        return reserve(self.store,"owner/repo",1,self.policy,self.evidence,self.obs)
    def test_replay(self):
        first = self.run_reserve()
        self.assertEqual(first["status"],"reserved")
        self.assertFalse(first["dispatch_authorized"])
        self.assertEqual(self.run_reserve()["status"],"already_reserved")
    def test_provider_change(self):
        self.run_reserve()
        self.policy["provider"] = "other"
        self.assertEqual(self.run_reserve()["status"],"already_reserved")
    def test_cost(self):
        self.evidence["hard_overage_stop_verified"] = False
        self.assertEqual(self.run_reserve()["status"],"blocked")
        self.assertFalse(self.store.records)
    def test_pending(self):
        self.obs["pending"] = True
        self.assertEqual(self.run_reserve()["status"],"blocked")
    def test_stale(self):
        self.obs["head"] = "c"*40
        self.assertEqual(self.run_reserve()["status"],"blocked")
    def test_current(self):
        self.obs["current_review_ids"] = [3]
        self.assertEqual(self.run_reserve()["status"],"blocked")
