import unittest
from merge_evidence import assess

class Fake:
    def __init__(self):
        self.pr = dict(head={"sha":"a"*40}, base={"sha":"b"*40}, state="open",
                       draft=False, changed_files=1, user={"login":"author"}, mergeable=True)
        self.files = [{"filename":"src/a", "status":"modified"}]
        self.runs = [{"name":"CI","app":{"id":1},"status":"completed",
                      "head_sha":"a"*40,"conclusion":"success"}]
        self.count = 0
        self.change = False
    def __call__(self,path,**params):
        if path == "pulls/1":
            self.count += 1
            return dict(self.pr, mergeable=False) if self.change and self.count > 1 else self.pr
        if path.endswith("/files"): return self.files
        if path.endswith("/reviews"): return [{"user":{"login":"reviewer"},"state":"APPROVED","commit_id":"a"*40}]
        if path.endswith("/check-runs"): return {"check_runs":self.runs}
        raise ValueError(path)

class EvidenceTest(unittest.TestCase):
    def test_observation_not_authority(self):
        result = assess(Fake(),1,{"CI":1})
        self.assertEqual(result["evidence"]["checks"]["CI"]["conclusion"],"success")
        self.assertEqual(result["decision"]["status"],"blocked")
        self.assertNotIn("reviewer_trusted",result["evidence"])
    def test_wrong_app(self):
        self.assertEqual(assess(Fake(),1,{"CI":2})["evidence"]["checks"],{})
    def test_duplicate(self):
        api = Fake()
        api.runs *= 2
        self.assertEqual(assess(api,1,{"CI":1})["evidence"]["checks"],{})
    def test_changed_pr(self):
        api = Fake()
        api.change = True
        self.assertNotIn("evidence",assess(api,1,{"CI":1}))
    def test_incomplete(self):
        api = Fake()
        api.files = []
        self.assertNotIn("evidence",assess(api,1,{"CI":1}))
    def test_rename(self):
        api = Fake()
        api.files = [{"filename":"src/a","status":"renamed","previous_filename":"AGENTS.md"}]
        self.assertIn("AGENTS.md",assess(api,1,{"CI":1})["evidence"]["paths"])
