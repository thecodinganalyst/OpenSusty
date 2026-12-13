import unittest
from runtime_entry import execute
from test_lease import Store

class RuntimeEntryTest(unittest.TestCase):
    def test_releases_after_read_only_selection(self):
        store = Store()
        result = execute(store, "a/b", "token", {"hold":False}, lambda *args: {"status":"blocked"})
        self.assertEqual(result["status"], "completed")
        self.assertIsNone(store.read()[1].owner)

    def test_failure_retains_lease(self):
        store = Store()
        def fail(*args):
            raise RuntimeError("uncertain")
        with self.assertRaises(RuntimeError):
            execute(store, "a/b", "token", {"hold":False}, fail)
        self.assertIsNotNone(store.read()[1].owner)
        self.assertEqual(execute(store, "a/b", "token", {"hold":False}, fail)["status"], "busy")

    def test_hold_never_calls_selector(self):
        store = Store()
        def unexpected(*args):
            self.fail("selector called under hold")
        result = execute(store, "a/b", "token", {"hold":True}, unexpected)
        self.assertEqual(result["result"]["reason"], "policy hold or invalid policy")
        self.assertIsNone(store.read()[1].owner)
