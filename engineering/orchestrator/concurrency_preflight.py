"""Advisory preflight; does not activate state or authorize recovery."""
from merge_eligibility import sha

GATES = ("lease_ref_protected", "reservation_namespace_protected",
         "restricted_writers_verified", "trusted_clock_verified",
         "lease_race_verified", "reservation_race_verified",
         "live_recovery_verified", "all_entrypoints_guarded",
         "operational_state_verified", "no_outstanding_dispatch")

def assess(evidence, expected_main):
    if not isinstance(evidence, dict) or not sha(expected_main):
        return {"status":"blocked", "reasons":["invalid evidence"], "activation_authorized":False}
    reasons = [gate for gate in GATES if evidence.get(gate) is not True]
    if evidence.get("main") != expected_main:
        reasons.append("stale main evidence")
    return {"status":"blocked" if reasons else "candidate",
            "reasons":reasons, "activation_authorized":False}
