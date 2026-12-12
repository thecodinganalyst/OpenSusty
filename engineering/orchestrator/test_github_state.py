import unittest
from github_state import run

def issue(n=1, state="open", labels=("autonomy:ready",), **kw):
    return dict(number=n, state=state, labels=[{"name": l} for l in labels], assignees=[]) | kw

def policy(**kw):
    return dict(hold=False, completed=[], approved={"1": dict(priority=0, dependencies=[],
        acceptance_ids=["AC-1"], scope="bounded", verification="tests")}) | kw

def evaluate(p, issues, pulls=()):
    return run(p, "owner/repo", "test", lambda r, resource, t: issues if resource=="issues" else pulls)

class AdapterTest(unittest.TestCase):
    def test_approved(self):
        self.assertEqual(evaluate(policy(), [issue()])["issue"], 1)
    def test_labels_not_authority(self):
        self.assertEqual(evaluate(policy(approved={}), [issue()])["status"], "idle")
    def test_open_pr_blocks(self):
        self.assertEqual(evaluate(policy(), [issue()], [{"number": 2, "state": "open"}])["status"], "blocked")
    def test_hold_and_assignment(self):
        self.assertEqual(evaluate(policy(hold=True), [issue()])["status"], "blocked")
        self.assertEqual(evaluate(policy(), [issue(assignees=[{}])])["status"], "idle")
    def test_dependency(self):
        p = policy(completed=[2])
        p["approved"]["1"]["dependencies"] = [2]
        self.assertEqual(evaluate(p, [issue(), issue(2, "closed", state_reason="not_planned")])["status"], "idle")
        self.assertEqual(evaluate(p, [issue(), issue(2, "closed", state_reason="completed")])["issue"], 1)
    def test_failure(self):
        def broken(*args):
            raise OSError("network")
        self.assertEqual(run(policy(), "owner/repo", "test", broken)["status"], "blocked")
        self.assertEqual(evaluate(policy(), [issue(), issue()])["status"], "blocked")
