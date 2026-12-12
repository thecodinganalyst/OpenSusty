"""Inactive entry point for trusted synchronous work; no agent dispatch."""
from lease_lifecycle import Lifecycle

def run_guarded(store, task, ttl, work, reconcile, *, clock=None):
    lifecycle = Lifecycle(store) if clock is None else Lifecycle(store, clock)
    if not lifecycle.start(task, ttl):
        return {"status": "busy"}
    # Exceptions deliberately retain the lease for explicit recovery.
    lifecycle.require_owner()
    result = work(lifecycle)
    lifecycle.require_owner()
    if reconcile(result) is not True:
        return {"status": "blocked", "reason": "reconciliation required"}
    lifecycle.finish()
    return {"status": "completed", "result": result}
