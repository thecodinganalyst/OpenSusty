# Candidate business rules

Store rules by applicability, calculations and disclosures as they are researched. Use the [rule template](../templates/rule.md); maintain one stable rule ID with explicit semantic versions. Cite finding IDs and exact source clauses. Preserve prior versions for historical outputs.

Optional YAML (illustrative field contract, not a runtime schema):
```yaml
id: BR-EXAMPLE-001
version: 1
status: draft
production_ready: false
source_findings: []
applicability:
  jurisdiction: null
  framework_edition: null
  effective_start: null
  effective_end: null
inputs: []
outputs: []
unknown_handling: unresolved
scenarios: []
traceability:
  features: []
  playbook_stages: []
  acceptance_ids: []
  gap_ids: []
  issues: []
review:
  reviewer: null
  evidence: null
  date: null
```

Null/empty values are incomplete, not wildcards; missing evidence cannot imply applicability or exemption. Keep source facts separate from derived rules. A source-checked record only establishes the documented source; a rule remains non-production until material decisions, review, rights and release gates are satisfied. No loader, rule engine or automated approval is proposed by RES-01.
