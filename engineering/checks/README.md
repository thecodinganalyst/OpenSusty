# Quality check register
All checks below planned, not executable yet. Assign command, CI job, owner, trigger and evidence after stack selection.
| ID | Check | Gate |
|---|---|---|
| CHK-01 | Build, lint and formatting | PR |
| CHK-02 | Unit and calculation regression | PR |
| CHK-03 | Integration and tenant isolation | PR |
| CHK-04 | Architecture dependency rules | PR |
| CHK-05 | Migration and schema integrity | PR |
| CHK-06 | Secret, dependency and static security scanning | PR |
| CHK-07 | Business scenario traceability and regression | PR/release |
| CHK-08 | UI journey and accessibility | relevant PR/release |
| CHK-09 | Report immutability and provenance | PR |
| CHK-10 | Deployment smoke, backup/restore and rollback | release |
| CHK-11 | Documentation links and consistency | docs PR |
Failure blocks applicable gate; no silent skip. Record approved temporary exceptions with owner, reason, expiry and mitigation; non-waivable invariants remain enforced. Branch protection and CI configuration are future implementation work.

CHK-12 (planned): Terraform cost/resource policy, budget notification simulation, registry retention verification and deployment freeze checks; gate infrastructure PR/release. See [FinOps](../playbook/finops.md).

[Technology gate contracts](technology-gates.md) define proposed tools, triggers and evidence for all 12 checks.

CHK-13 (planned): IAM federation, SCIM protocol and interoperability, lifecycle, credential rotation, role mapping, revocation and segregation verification. See docs/iam/acceptance.md.
