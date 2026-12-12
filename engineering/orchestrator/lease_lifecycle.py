"""Explicit ownership lifecycle; no automatic dispatch or recovery."""
from lease import claim, valid, renew, release, recover
from uuid import uuid4
from time import time

class OwnershipLost(RuntimeError):
    pass

class Lifecycle:
    def __init__(self, store, clock=lambda: int(time())):
        self.store = store
        self.clock = clock
        self.owner = str(uuid4())
        self.generation = None

    def start(self, task, ttl):
        if self.generation is not None:
            raise RuntimeError("execution already claimed")
        lease = claim(self.store, self.owner, task, self.clock(), ttl)
        if lease is None:
            return False
        self.generation = lease.generation
        return True

    def require_owner(self):
        _, state = self.store.read()
        if not valid(state, self.owner, self.generation, self.clock()):
            raise OwnershipLost("missing, expired or stale ownership")
        return state

    def _transition(self, transition, *args):
        revision, state = self.store.read()
        proposed = transition(state, self.owner, self.generation, self.clock(), *args)
        if proposed is None or not self.store.compare_and_swap(revision, proposed):
            raise OwnershipLost("lease transition rejected")
        return proposed

    def heartbeat(self, ttl):
        return self._transition(renew, ttl)

    def finish(self):
        # Caller must establish all dispatched work has stopped and reconcile writes.
        return self._transition(release)

def recover_verified(store, generation, now, *, stopped, reconciled):
    """Trusted operator only; evidence must be established outside this function."""
    revision, state = store.read()
    proposed = recover(state, generation, now, stopped=stopped, reconciled=reconciled)
    return proposed is not None and store.compare_and_swap(revision, proposed)
