import unittest
from reviewer_policy import plan_review

class ReviewerPolicyTest(unittest.TestCase):
    def setUp(self):
        self.p = dict(enabled=True, hold=False, provider="copilot", additional_spend_cents=0)
        self.e = dict.fromkeys(("ci_verified","lease_valid","independent_identity_verified",
            "billing_fresh","hard_overage_stop_verified","actions_budget_verified",
            "no_pending_review","no_current_review"), True)
        self.e.update(head="a"*40, base="b"*40, remaining_included_units=100, maximum_review_units=10)
    def test_candidate_not_authorized(self):
        result = plan_review(self.p,self.e)
        self.assertEqual(result["status"],"candidate")
        self.assertFalse(result["dispatch_authorized"])
    def test_gates(self):
        for key in self.e:
            e = dict(self.e)
            del e[key]
            self.assertEqual(plan_review(self.p,e)["status"],"blocked")
    def test_overage(self):
        for limit in (2000, None, False):
            self.assertEqual(plan_review(dict(self.p,additional_spend_cents=limit),self.e)["status"],"blocked")
    def test_allowance(self):
        for bound in (None,0,101,True):
            self.assertEqual(plan_review(self.p,dict(self.e,maximum_review_units=bound))["status"],"blocked")
    def test_hold(self):
        self.assertEqual(plan_review(dict(self.p,hold=True),self.e)["status"],"blocked")
