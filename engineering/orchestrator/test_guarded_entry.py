import unittest
from guarded_entry import run_guarded
from lease_lifecycle import OwnershipLost
from test_lease import Store
from lease import claim

class EntryTest(unittest.TestCase):
    def test_success(self):
        store = Store()
        self.assertEqual(run_guarded(store, 1, 30, lambda l: l.require_owner().task,
                                     lambda r: r == 1, clock=lambda: 10)["status"], "completed")
        self.assertIsNone(store.read()[1].owner)
    def test_busy(self):
        store = Store()
        claim(store, "other", 1, 10, 30)
        self.assertEqual(run_guarded(store, 2, 30, lambda l: self.fail("duplicate"),
                                     lambda r: True, clock=lambda: 10)["status"], "busy")
    def test_unreconciled(self):
        store = Store()
        self.assertEqual(run_guarded(store, 1, 30, lambda l: None,
                                     lambda r: False, clock=lambda: 10)["status"], "blocked")
        self.assertIsNotNone(store.read()[1].owner)
    def test_failure_retains_lease(self):
        store = Store()
        def fail(l):
            raise RuntimeError("interrupted")
        with self.assertRaises(RuntimeError):
            run_guarded(store, 1, 30, fail, lambda r: True, clock=lambda: 10)
        self.assertIsNotNone(store.read()[1].owner)
    def test_expired(self):
        store = Store()
        now = [10]
        def work(l):
            now[0] = 40
        with self.assertRaises(OwnershipLost):
            run_guarded(store, 1, 30, work, lambda r: True, clock=lambda: now[0])
        self.assertIsNotNone(store.read()[1].owner)
