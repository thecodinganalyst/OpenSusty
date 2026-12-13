"""Provider-neutral review planning; no dispatch or billing operations."""
from merge_eligibility import sha

def plan_review(policy, evidence):
    def blocked(reason):
        return {"status": "blocked", "reason": reason, "dispatch_authorized": False}
    if not isinstance(policy, dict) or not isinstance(evidence, dict):
        return blocked("invalid input")
    if policy.get("enabled") is not True or policy.get("hold") is not False:
        return blocked("review disabled or held")
    provider = policy.get("provider")
    if not isinstance(provider, str) or not provider.strip():
        return blocked("unknown provider")
    if not sha(evidence.get("head")) or not sha(evidence.get("base")):
        return blocked("invalid revision")
    for gate in ("ci_verified", "lease_valid", "independent_identity_verified",
                 "billing_fresh", "hard_overage_stop_verified", "actions_budget_verified",
                 "no_pending_review", "no_current_review"):
        if evidence.get(gate) is not True:
            return blocked("missing gate: " + gate)
    if type(policy.get("additional_spend_cents")) is not int or policy["additional_spend_cents"] != 0:
        return blocked("nonzero or unknown overage policy")
    remaining, bound = evidence.get("remaining_included_units"), evidence.get("maximum_review_units")
    if type(remaining) is not int or type(bound) is not int or bound <= 0 or remaining < bound:
        return blocked("insufficient or unbounded allowance")
    return {"status": "candidate", "provider": provider, "head": evidence["head"],
            "base": evidence["base"], "dispatch_authorized": False}
