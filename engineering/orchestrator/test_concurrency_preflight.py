import unittest
from concurrency_preflight import assess, GATES

class PreflightTest(unittest.TestCase):
    def test_each_gate(self):
        for gate in GATES:
            with self.subTest(gate=gate):
                e = dict.fromkeys(GATES, True)
                e["main"] = "a"*40
                e[gate] = False
                self.assertEqual(assess(e,"a"*40)["status"],"blocked")
    def test_candidate_not_authority(self):
        e = dict.fromkeys(GATES, True)
        e["main"] = "a"*40
        self.assertEqual(assess(e,"a"*40)["status"],"candidate")
        self.assertFalse(assess(e,"a"*40)["activation_authorized"])
    def test_stale(self):
        e = dict.fromkeys(GATES, True)
        e["main"] = "b"*40
        self.assertEqual(assess(e,"a"*40)["status"],"blocked")
    def test_missing(self):
        self.assertEqual(assess({},"a"*40)["status"],"blocked")
