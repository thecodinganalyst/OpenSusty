"""Conservative reviewer observations; never authorizes dispatch or merge."""
from merge_eligibility import sha

def observe(policy, snapshot):
    def blocked(reason):
        return {"status": "blocked", "reason": reason, "dispatch_authorized": False}
    try:
        head, base = snapshot["head"], snapshot["base"]
        author = snapshot["author_id"]
        reviewer = policy["reviewer_id"]
        if not sha(head) or not sha(base):
            return blocked("invalid revision")
        if any(type(i) is not int or i <= 0 for i in (author, reviewer)) or author == reviewer:
            return blocked("independent identity missing")
        if snapshot["complete"] is not True or snapshot["stable"] is not True:
            return blocked("incomplete or unstable observations")
        reviews, threads, pending = (snapshot[k] for k in ("reviews", "threads", "pending_reviewer_ids"))
        if not all(isinstance(x, list) for x in (reviews, threads, pending)):
            return blocked("invalid observations")
        if any(type(i) is not int or i <= 0 for i in pending):
            return blocked("invalid pending identity")
        if any(type(t["resolved"]) is not bool for t in threads):
            return blocked("invalid thread state")
        if any(not t["resolved"] for t in threads):
            return blocked("unresolved threads")
        ids = set()
        current = []
        for review in reviews:
            rid, uid, revision, state = (review[k] for k in ("id", "reviewer_id", "head", "state"))
            if any(type(i) is not int or i <= 0 for i in (rid, uid)) or rid in ids or not sha(revision):
                return blocked("invalid review identity")
            ids.add(rid)
            if state not in ("APPROVED", "COMMENTED", "CHANGES_REQUESTED", "DISMISSED", "PENDING"):
                return blocked("unknown review state")
            if state in ("CHANGES_REQUESTED", "PENDING"):
                return blocked("outstanding review")
            if uid == reviewer and revision == head and state != "DISMISSED":
                current.append(rid)
        return {"status": "observed", "head": head, "base": base,
                "reviewer_id": reviewer, "pending": reviewer in pending,
                "current_review_ids": current, "dispatch_authorized": False,
                "semantic_review_verified": False}
    except (KeyError, TypeError, AttributeError):
        return blocked("missing or invalid observations")
