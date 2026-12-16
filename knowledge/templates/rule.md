# Candidate business rule template

- Rule ID and version: BR-<domain>-<number>, v1 (keep ID stable; new version on semantic change)
- Title, owner role, research record IDs and source finding IDs:
- Status: draft, source-checked, approved, superseded
- Scope (jurisdiction, framework and edition; effective dates/period; applicability predicates):
- Inputs (types, units, required/optional, evidence, reference and revision dates):
- Preconditions:
- Decision or computation (units, conversions, precision/rounding, factor and GWP basis where relevant):
- Result and rationale, reporting limitations:
- Missing, unknown, invalid, conflicting, out-of-scope and exceptional inputs:
- Worked and negative cases (synthetic, reproducible):
- Feature ID, playbook stage, acceptance IDs, gap IDs, downstream issue and future test IDs:
- Approval evidence (reviewer, date, scope, decision; pending if none); supersedes:
- Production readiness: blocked unless approved for the specific scope, source/factor rights and applicable release gates met.

Optional structured YAML representation is documented in [rules](../rules/README.md). Markdown/source analysis remains authoritative until a separately reviewed implementation defines its machine contract.
