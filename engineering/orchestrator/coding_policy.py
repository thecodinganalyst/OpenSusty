"""Advisory coding dispatch gate; never invokes a provider."""
from merge_eligibility import sha

GATES = ("provider_available", "provider_identity_verified", "dispatch_permission_verified",
         "lease_valid", "approved_scope", "dependencies_complete", "base_current",
         "no_outstanding_dispatch", "billing_fresh", "hard_overage_stop_verified",
         "actions_budget_verified", "reconciliation_supported")

def plan(policy, evidence):
    def blocked(reason):
        return {"status":"blocked","reason":reason,"dispatch_authorized":False}
    if not isinstance(policy, dict) or not isinstance(evidence, dict):
        return blocked("invalid input")
    if policy.get("enabled") is not True or policy.get("hold") is not False:
        return blocked("coding disabled or held")
    provider = policy.get("provider")
    if not isinstance(provider, str) or not provider.strip():
        return blocked("unknown provider")
    if type(policy.get("additional_spend_cents")) is not int or policy["additional_spend_cents"] != 0:
        return blocked("nonzero or unknown spending policy")
    if not sha(evidence.get("base")) or type(evidence.get("issue")) is not int or evidence["issue"] <= 0:
        return blocked("invalid task identity")
    for gate in GATES:
        if evidence.get(gate) is not True:
            return blocked("missing gate: "+gate)
    remaining, bound = evidence.get("remaining_included_units"), evidence.get("maximum_task_units")
    if type(remaining) is not int or type(bound) is not int or bound <= 0 or remaining < bound:
        return blocked("insufficient or unbounded allowance")
    return {"status":"candidate","provider":provider,"issue":evidence["issue"],
            "base":evidence["base"],"dispatch_authorized":False}
