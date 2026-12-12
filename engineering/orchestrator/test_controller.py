import unittest
from controller import select

def issue(n=1, **kw):
    return dict(number=n, approved=True, ready=True, owner=None, hold=False,
                priority=1, dependencies=[], acceptance_ids=["AC-1"],
                scope="bounded", verification="unit tests") | kw

def snapshot(*issues, **kw):
    return dict(complete=True, hold=False, active_work=[], completed=[], issues=list(issues)) | kw

class ControllerTest(unittest.TestCase):
    def test_priority_and_tie(self):
        self.assertEqual(select(snapshot(issue(3, priority=0), issue(2, priority=0), issue(1)))["issue"], 2)
    def test_dependencies(self):
        self.assertEqual(select(snapshot(issue(dependencies=[9])))["status"], "idle")
        self.assertEqual(select(snapshot(issue(dependencies=[9]), completed=[9]))["issue"], 1)
    def test_hold_and_active(self):
        for kw in (dict(hold=True), dict(active_work=[21]), dict(complete=False), dict(active_work=None)):
            self.assertEqual(select(snapshot(issue(), **kw))["status"], "blocked")
    def test_unready(self):
        for kw in (dict(approved=False), dict(owner="agent"), dict(acceptance_ids=[]), dict(verification=""), dict(hold=True)):
            self.assertEqual(select(snapshot(issue(**kw)))["status"], "idle")
    def test_empty_and_duplicate(self):
        self.assertEqual(select(snapshot())["status"], "idle")
        self.assertEqual(select(snapshot(issue(), issue()))["status"], "blocked")
    def test_invalid(self):
        self.assertEqual(select(None)["status"], "blocked")
        self.assertEqual(select(snapshot(issue(priority=True)))["status"], "idle")
        self.assertEqual(select(snapshot(issue(), completed=[True]))["status"], "blocked")
