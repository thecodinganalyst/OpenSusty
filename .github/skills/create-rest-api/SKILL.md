---
name: create-rest-api
description: Create or revise REST contracts. Use for OpenSusty implementation tasks of this type.
---
# Create or revise REST contracts
## Prerequisites and inputs
Read root AGENTS.md, engineering playbook, applicable accepted ADRs and business feature/scenario IDs. Inspect current implementation and available tools. Resolve conflicting or missing requirements with owner.
## Procedure
1. Define versioned resource and explicit command endpoints
2. Validate DTOs
3. Authorize membership and resource
4. Document OpenAPI, pagination, problem details and revision preconditions
5. Test invalid and unauthorized requests.
## Prohibited practices
No entity serialization, generic status patch, trusting tenant header alone or sensitive error payloads.
## Verification and completion
Use applicable CHK-03, CHK-07 from engineering/checks/README.md and command contracts in engineering/toolbox/README.md. Record exact commands, results, skipped checks and blockers. Link feature/scenario IDs and changed files in PR. Do not claim planned commands are executable. Human review required.
