import unittest
from runtime_entry import execute
from test_lease import Store

class RuntimeEntryTest(unittest.TestCase):
    def test_releases_after_read_only_selection(self):
        store = Store()
        result = execute(store, "a/b", "token", {}, lambda *args: {"status":"blocked"})
        self.assertEqual(result["status"], "completed")
        self.assertIsNone(store.read()[1].owner)

    def test_failure_retains_lease(self):
        store = Store()
        def fail(*args):
            raise RuntimeError("uncertain")
        with self.assertRaises(RuntimeError):
            execute(store, "a/b", "token", {}, fail)
        self.assertIsNotNone(store.read()[1].owner)
        self.assertEqual(execute(store, "a/b", "token", {}, fail)["status"], "busy")
