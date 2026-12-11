---
name: implement-domain-event
description: Implement durable domain event handling. Use for OpenSusty implementation tasks of this type.
---
# Implement durable domain event handling
## Prerequisites and inputs
Read root AGENTS.md, engineering playbook, applicable accepted ADRs and business feature/scenario IDs. Inspect current implementation and available tools. Resolve conflicting or missing requirements with owner.
## Procedure
1. Identify event contract and owning transaction
2. Use accepted durable local mechanism after spike
3. Pin revision and correlation
4. Make consumers idempotent
5. Test rollback, replay and recovery on scale-to-zero
6. Synchronously recheck publication dependencies.
## Prohibited practices
No in-memory-only critical delivery, sensitive payload or asynchronous authorization.
## Verification and completion
Use applicable CHK-03, CHK-04, CHK-09 from engineering/checks/README.md and command contracts in engineering/toolbox/README.md. Record exact commands, results, skipped checks and blockers. Link feature/scenario IDs and changed files in PR. Do not claim planned commands are executable. Human review required.
