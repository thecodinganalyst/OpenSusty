"""Pure advisory evaluator. Never authorizes or executes a merge."""
import re

LOW_RISK = {"documentation", "tests", "bounded_bugfix", "refactor", "approved_feature"}
GATES = ("approved_scope", "acceptance_verified", "dependencies_complete",
         "inventory_verified", "semantic_review", "lease_valid", "base_current",
         "no_conflicts", "no_hold", "no_unresolved_findings", "no_test_weakening",
         "security_checks", "budget_verified", "permissions_verified",
         "branch_protection_verified", "no_bypass", "merge_result_verified")
PROTECTED = (".github/", "engineering/", "playbook/", "infra/", "docs/iam/", "docs/adr/")
def sha(value):
    return isinstance(value, str) and re.fullmatch("[0-9a-f]{40}", value) is not None

def evaluate(evidence, required_checks):
    reasons = []
    if not isinstance(evidence, dict):
        return {"status": "blocked", "reasons": ["invalid evidence"], "merge_authorized": False}
    head = evidence.get("head")
    base = evidence.get("base")
    if not sha(head) or not sha(base):
        reasons.append("invalid commit identity")
    if evidence.get("risk") not in LOW_RISK:
        reasons.append("risk requires human review")
    paths = evidence.get("paths")
    if not isinstance(paths, list) or not paths or any(
        not isinstance(p, str) or not p or p.startswith("/") or ".." in p.split("/")
        or p.lower().endswith("agents.md") or p.lower().startswith(PROTECTED)
        for p in paths):
        reasons.append("protected or invalid changed paths")
    for gate in GATES:
        if evidence.get(gate) is not True:
            reasons.append("missing gate: " + gate)
    author, reviewer = evidence.get("author"), evidence.get("reviewer")
    if (not isinstance(author, str) or not author.strip() or
        not isinstance(reviewer, str) or not reviewer.strip() or
        author.casefold().strip() == reviewer.casefold().strip() or
        evidence.get("reviewer_trusted") is not True or evidence.get("review_head") != head
        or evidence.get("review_base") != base):
        reasons.append("independent exact-revision review missing")
    checks = evidence.get("checks")
    if (not isinstance(required_checks, list) or not required_checks or
        any(not isinstance(n, str) or not n.strip() for n in required_checks)
        or not isinstance(checks, dict)):
        reasons.append("missing trusted check inventory")
    else:
        for name in required_checks:
            check = checks.get(name)
            if not isinstance(check, dict) or check.get("head") != head or check.get("conclusion") != "success":
                reasons.append("missing or unsuccessful check: " + name)
    return {"status": "blocked" if reasons else "shadow_eligible",
            "reasons": reasons, "merge_authorized": False}
