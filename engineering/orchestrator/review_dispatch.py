"""Reserve at most one review attempt per PR head; never dispatch."""
import hashlib
import json
from urllib.error import HTTPError
from reviewer_policy import plan_review

def reserve(store, repo, number, policy, evidence, observation):
    blocked = {"status": "blocked", "dispatch_authorized": False}
    try:
        plan = plan_review(policy, evidence)
        if plan["status"] != "candidate" or type(number) is not int or number <= 0:
            return blocked
        if (observation["status"] != "observed" or observation["head"] != plan["head"]
                or observation["base"] != plan["base"] or observation["pending"] is not False
                or observation["current_review_ids"] != []):
            return blocked
        if not isinstance(repo, str) or not repo.strip():
            return blocked
        # Deliberately exclude provider and base: changing either must not
        # silently allow a second request for the same head.
        key = hashlib.sha256(json.dumps([repo.casefold(), number, plan["head"]],
                                        separators=(",", ":")).encode()).hexdigest()
        record = {"repo": repo.casefold(), "number": number, "head": plan["head"],
                  "base": plan["base"], "provider": plan["provider"],
                  "state": "reserved"}
        if store.create_once(key, record) is not True:
            return {"status": "already_reserved", "dispatch_authorized": False}
        return {"status": "reserved", "key": key, "dispatch_authorized": False}
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        return blocked

class GitHubReservationStore:
    """Atomic ref creation; no deletion, retry or force update."""
    def __init__(self, api, parent):
        from merge_eligibility import sha
        if not sha(parent):
            raise ValueError("invalid parent")
        self.api, self.parent = api, parent
    def create_once(self, key, record):
        import re
        if not re.fullmatch("[0-9a-f]{64}", key):
            raise ValueError("invalid key")
        ref = "heads/orchestrator-review-reservations/" + key
        tree = self.api("POST", "trees", {"tree": [{"path": "reservation.json",
            "mode": "100644", "type": "blob", "content": json.dumps(record, sort_keys=True)}]})
        commit = self.api("POST", "commits", {"message": "Reserve review attempt",
            "tree": tree["sha"], "parents": [self.parent]})
        try:
            result = self.api("POST", "refs", {"ref": "refs/" + ref, "sha": commit["sha"]})
        except HTTPError as exc:
            if exc.code in (409, 422):
                existing = self.api("GET", "ref/" + ref)
                if existing["ref"] == "refs/" + ref:
                    return False
            raise
        if result["ref"] != "refs/" + ref or result["object"]["sha"] != commit["sha"]:
            raise ValueError("ambiguous reservation")
        return True
