---
name: implement-tenant-security
description: Enforce tenant and resource isolation. Use for OpenSusty implementation tasks of this type.
---
# Enforce tenant and resource isolation
## Prerequisites and inputs
Read root AGENTS.md, engineering playbook, applicable accepted ADRs and business feature/scenario IDs. Inspect current implementation and available tools. Resolve conflicting or missing requirements with owner.
## Procedure
1. Derive principal from validated OIDC token
2. Verify active membership and permission
3. Scope queries and writes
4. Enforce composite tenant references
5. Test two tenants, revoked membership, jobs, exports and evidence
6. If RLS enabled test non-owner pooled sessions.
## Prohibited practices
No client-trusted roles, global unscoped lookup, implicit platform admin evidence access or secrets in frontend.
## Verification and completion
Use applicable CHK-03, CHK-06 from engineering/checks/README.md and command contracts in engineering/toolbox/README.md. Record exact commands, results, skipped checks and blockers. Link feature/scenario IDs and changed files in PR. Do not claim planned commands are executable. Human review required.
