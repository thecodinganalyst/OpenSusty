---
name: create-database-migration
description: Create Flyway migrations. Use for OpenSusty implementation tasks of this type.
---
# Create Flyway migrations
## Prerequisites and inputs
Read root AGENTS.md, engineering playbook, applicable accepted ADRs and business feature/scenario IDs. Inspect current implementation and available tools. Resolve conflicting or missing requirements with owner.
## Procedure
1. Inspect existing schema
2. Add forward-only versioned migration
3. Define tenant-scoped constraints and indexes
4. Use expand/contract for breaking changes
5. Test fresh and upgrade PostgreSQL
6. Document backup and recovery.
## Prohibited practices
Never edit applied migration, use production ddl-auto update or run destructive SQL without approval.
## Verification and completion
Use applicable CHK-05, CHK-10 from engineering/checks/README.md and command contracts in engineering/toolbox/README.md. Record exact commands, results, skipped checks and blockers. Link feature/scenario IDs and changed files in PR. Do not claim planned commands are executable. Human review required.
