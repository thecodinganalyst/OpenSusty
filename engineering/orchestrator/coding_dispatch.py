"""Provider-neutral reservation planning. No live writes or provider invocation."""
import hashlib
import json
from coding_policy import plan

def prepare(repo, policy, evidence):
    result = plan(policy, evidence)
    if result["status"] != "candidate":
        return result
    if not isinstance(repo, str) or not repo.strip():
        return {"status":"blocked","reason":"invalid repository","dispatch_authorized":False}
    # One logical assignment per issue, regardless of provider or base changes.
    key = hashlib.sha256(json.dumps(["coding",repo.casefold(),result["issue"]],
                                   separators=(",",":")).encode()).hexdigest()
    return dict(result, key=key, reservation_required=True)

def reconcile(observation):
    # Unknown or ambiguous external state never authorizes retry or release.
    if not isinstance(observation, dict):
        return "blocked"
    if observation.get("identity_verified") is not True or observation.get("complete") is not True:
        return "blocked"
    if observation.get("state") in ("queued","running"):
        return "outstanding"
    if observation.get("state") in ("completed","failed","cancelled") and observation.get("stopped") is True and observation.get("effects_reconciled") is True:
        return "terminal"
    return "blocked"
