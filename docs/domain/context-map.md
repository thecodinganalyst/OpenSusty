# Bounded contexts and context map
Draft logical boundaries, not deployment units. Proposed nine contexts.
| Context | Owns | Features |
|---|---|---|
| Identity and tenancy (IAM) | Tenant, membership, roles, authorization policy | F01 |
| Organisation (ORG) | Profile, entities, facilities, relationships | F02 |
| Reporting setup (SET) | Cycle, applicability, screening, boundary and source inventory | F02–F05/F13 |
| ESG knowledge (KNW) | Framework editions, definitions, mappings, method specifications | F06 |
| Data collection (COL) | Requests, activity revisions, evidence, import batches | F07–F09 |
| Carbon accounting (CAR) | Factor releases, factor revisions, runs and results | F10–F12/F20 |
| Governance (GOV) | Findings, review decisions, audit records | F14/F15 |
| Disclosure (DIS) | Coverage, narratives, drafts, snapshots, corrections | F16–F18/F21 |
| Improvement (IMP) | Actions and next-cycle proposals | F19 |
```mermaid
flowchart TD
 IAM --> ORG
 ORG --> SET
 KNW --> SET
 SET --> COL
 KNW --> COL
 COL --> CAR
 SET --> CAR
 KNW --> CAR
 CAR --> DIS
 KNW --> DIS
 SET --> DIS
 COL --> GOV
 CAR --> GOV
 GOV --> DIS
 DIS --> IMP
 IMP -. next cycle proposal .-> SET
```
Arrows indicate information supplied, not code imports. IAM authorization applies everywhere. GOV supplies review policy and decisions; owning contexts enforce transitions through explicit contracts, not direct writes to each other's records. Audit receives facts from all contexts. IMP proposes setup changes through commands, not direct mutation. No shared mutable domain objects across contexts. Use IDs and immutable revision references; distinguish platform-published knowledge from tenant-owned records. Tenant-specific definitions/factors cannot leak to other tenants. Physical module layout and synchronous/asynchronous transport deferred to ADR.
