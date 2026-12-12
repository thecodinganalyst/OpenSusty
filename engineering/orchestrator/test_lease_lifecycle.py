import unittest
from lease_lifecycle import Lifecycle, OwnershipLost, recover_verified
from test_lease import Store

class LifecycleTest(unittest.TestCase):
    def setUp(self):
        self.store = Store()
        self.now = 10
        self.a = Lifecycle(self.store, lambda: self.now)
        self.b = Lifecycle(self.store, lambda: self.now)

    def test_exclusive_and_release(self):
        self.assertTrue(self.a.start(1, 30))
        self.assertFalse(self.b.start(2, 30))
        self.a.require_owner()
        self.a.finish()
        self.assertTrue(self.b.start(2, 30))
        with self.assertRaises(OwnershipLost):
            self.a.require_owner()

    def test_interruption(self):
        self.assertTrue(self.a.start(1, 30))
        self.now = 40
        with self.assertRaises(OwnershipLost):
            self.a.require_owner()
        self.assertFalse(self.b.start(2, 30))
        self.assertFalse(recover_verified(self.store, 1, self.now, stopped=False, reconciled=True))
        self.assertFalse(recover_verified(self.store, 1, self.now, stopped=True, reconciled=False))
        self.assertTrue(recover_verified(self.store, 1, self.now, stopped=True, reconciled=True))
        self.assertTrue(self.b.start(2, 30))
        with self.assertRaises(OwnershipLost):
            self.a.finish()

    def test_heartbeat(self):
        self.a.start(1, 30)
        self.now = 20
        self.assertEqual(self.a.heartbeat(30).expires, 50)
        self.now = 40
        self.a.require_owner()

    def test_stale_recovery(self):
        self.a.start(1, 30)
        self.now = 40
        self.assertFalse(recover_verified(self.store, 0, self.now, stopped=True, reconciled=True))
