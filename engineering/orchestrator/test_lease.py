import unittest
from lease import Lease, acquire, valid, renew, release, recover, claim

class Store:
    def __init__(self):
        self.state = Lease()
        self.revision = 0
    def read(self):
        return self.revision, self.state
    def compare_and_swap(self, revision, state):
        if revision != self.revision:
            return False
        self.state = state
        self.revision += 1
        return True

class LeaseTest(unittest.TestCase):
    def test_exclusive(self):
        store = Store()
        self.assertIsNotNone(claim(store, "manual", 1, 10, 30))
        self.assertIsNone(claim(store, "scheduled", 2, 11, 30))
    def test_cas_conflict(self):
        store = Store()
        revision, state = store.read()
        self.assertIsNotNone(claim(store, "first", 1, 10, 30))
        self.assertFalse(store.compare_and_swap(revision, acquire(state, "second", 2, 10, 30)))
    def test_expiration_not_takeover(self):
        lease = acquire(Lease(), "a", 1, 10, 30)
        self.assertFalse(valid(lease, "a", 1, 40))
        self.assertIsNone(acquire(lease, "b", 2, 41, 30))
        self.assertIsNone(recover(lease, 1, 41, stopped=True))
        free = recover(lease, 1, 41, stopped=True, reconciled=True)
        self.assertEqual(acquire(free, "b", 2, 42, 30).generation, 3)
    def test_fencing(self):
        lease = acquire(Lease(), "a", 1, 10, 30)
        self.assertIsNone(release(lease, "b", 1, 11))
        self.assertIsNone(renew(lease, "a", 0, 11, 30))
        self.assertEqual(renew(lease, "a", 1, 20, 30).expires, 50)
        free = release(lease, "a", 1, 20)
        self.assertFalse(valid(acquire(free, "a", 1, 21, 30), "a", 1, 22))
    def test_invalid(self):
        with self.assertRaises(ValueError):
            acquire(Lease(), "", 1, 0, 30)
        with self.assertRaises(ValueError):
            acquire(Lease(), "a", 1, 0, 0)
