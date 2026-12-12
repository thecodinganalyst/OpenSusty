"""Pure lease transitions. Persistence requires atomic compare-and-swap."""
from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Lease:
    generation: int = 0
    owner: str | None = None
    task: int | None = None
    expires: int = 0

def acquire(current, owner, task, now, ttl):
    if not isinstance(owner, str) or not owner.strip() or type(task) is not int or task <= 0:
        raise ValueError("invalid owner or task")
    if type(now) is not int or now < 0 or type(ttl) is not int or not 1 <= ttl <= 3600:
        raise ValueError("invalid time")
    # Expiration is not proof that a previous agent stopped.
    if current.owner is not None:
        return None
    return Lease(current.generation + 1, owner, task, now + ttl)

def valid(current, owner, generation, now):
    return (current.owner is not None and current.owner == owner
            and current.generation == generation and now < current.expires)

def renew(current, owner, generation, now, ttl):
    if type(ttl) is not int or not 1 <= ttl <= 3600:
        raise ValueError("invalid ttl")
    if not valid(current, owner, generation, now):
        return None
    return replace(current, expires=max(current.expires, now + ttl))

def release(current, owner, generation, now):
    if not valid(current, owner, generation, now):
        return None
    return Lease(generation=current.generation + 1)

def recover(current, generation, now, *, stopped=False, reconciled=False):
    # Trusted caller must independently establish both facts.
    if (current.owner is None or current.generation != generation
            or now < current.expires or stopped is not True or reconciled is not True):
        return None
    return Lease(generation=current.generation + 1)

def claim(store, owner, task, now, ttl):
    """Store must return (revision, Lease); CAS must be atomic, never force-write."""
    revision, current = store.read()
    proposed = acquire(current, owner, task, now, ttl)
    if proposed is None or not store.compare_and_swap(revision, proposed):
        return None
    return proposed
