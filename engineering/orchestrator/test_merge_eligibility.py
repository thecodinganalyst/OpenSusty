import unittest
from merge_eligibility import evaluate, GATES

class EligibilityTest(unittest.TestCase):
    def setUp(self):
        self.head = "a"*40
        self.base = "b"*40
        self.e = dict.fromkeys(GATES, True)
        self.e.update(head=self.head, base=self.base, risk="bounded_bugfix",
                      paths=["backend/src/Fix.java"], author="agent-a", reviewer="agent-b",
                      reviewer_trusted=True, review_head=self.head, review_base=self.base,
                      checks={"CI": {"head": self.head, "conclusion": "success"}})
    def test_shadow_only(self):
        result = evaluate(self.e, ["CI"])
        self.assertEqual(result["status"], "shadow_eligible")
        self.assertFalse(result["merge_authorized"])
    def test_every_gate(self):
        for gate in GATES:
            with self.subTest(gate=gate):
                e = dict(self.e)
                del e[gate]
                self.assertEqual(evaluate(e, ["CI"])["status"], "blocked")
    def test_protected_paths(self):
        for path in ["AGENTS.md", ".github/workflows/ci.yml", "engineering/playbook/a.md", "infra/main.tf", "backend/AGENTS.md"]:
            self.assertEqual(evaluate(dict(self.e, paths=[path]), ["CI"])["status"], "blocked")
    def test_review(self):
        for changes in [{"reviewer":" AGENT-A "}, {"review_head":"c"*40}, {"review_base":"c"*40}, {"reviewer_trusted":False}]:
            self.assertEqual(evaluate(dict(self.e, **changes), ["CI"])["status"], "blocked")
    def test_checks(self):
        for conclusion in ["failure", "skipped", "neutral", None]:
            e = dict(self.e, checks={"CI":{"head":self.head,"conclusion":conclusion}})
            self.assertEqual(evaluate(e, ["CI"])["status"], "blocked")
        self.assertEqual(evaluate(self.e, ["CI","missing"])["status"], "blocked")
        self.assertEqual(evaluate(self.e, [])["status"], "blocked")
        self.assertEqual(evaluate(dict(self.e, checks={"CI":{"head":"c"*40,"conclusion":"success"}}), ["CI"])["status"], "blocked")
    def test_unknown_risk(self):
        self.assertEqual(evaluate(dict(self.e, risk="unknown"), ["CI"])["status"], "blocked")
