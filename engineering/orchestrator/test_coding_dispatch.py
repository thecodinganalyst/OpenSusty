import unittest
from coding_policy import GATES, plan
from coding_dispatch import prepare, reconcile

class CodingDispatchTest(unittest.TestCase):
    def setUp(self):
        self.policy = dict(enabled=True,hold=False,provider="fixture",additional_spend_cents=0)
        self.evidence = dict.fromkeys(GATES,True)
        self.evidence.update(base="a"*40,issue=1,remaining_included_units=5,maximum_task_units=5)
    def test_all_gates_required(self):
        for gate in GATES:
            with self.subTest(gate=gate):
                self.assertEqual(plan(self.policy,dict(self.evidence,**{gate:False}))["status"],"blocked")
    def test_budget(self):
        for value in (None,False,1,-1):
            self.assertEqual(plan(dict(self.policy,additional_spend_cents=value),self.evidence)["status"],"blocked")
        self.assertEqual(plan(self.policy,dict(self.evidence,maximum_task_units=6))["status"],"blocked")
    def test_candidate_never_authorizes(self):
        a = prepare("a/b",self.policy,self.evidence)
        b = prepare("A/B",dict(self.policy,provider="other"),dict(self.evidence,base="b"*40))
        self.assertEqual(a["status"],"candidate")
        self.assertEqual(a["key"],b["key"])
        self.assertFalse(a["dispatch_authorized"])
    def test_reconcile(self):
        self.assertEqual(reconcile({}),"blocked")
        e = dict(identity_verified=True,complete=True,state="running")
        self.assertEqual(reconcile(e),"outstanding")
        self.assertEqual(reconcile(dict(e,state="failed",stopped=True)),"blocked")
        self.assertEqual(reconcile(dict(e,state="completed",stopped=True,effects_reconciled=True)),"terminal")
