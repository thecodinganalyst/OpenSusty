# OpenSusty conceptual domain model
Draft v0.2 | 2026-12-11. Refines initial conceptual model using engineering domain-design playbook. Not a physical schema or deployment architecture.

| Document | Purpose |
|---|---|
| [Glossary](domain/glossary.md) | Ubiquitous language |
| [Context map](domain/context-map.md) | Nine logical bounded contexts and ownership |
| [Aggregates](domain/aggregates.md) | Aggregate roots, commands, value objects |
| [Relationships](domain/relationships.md) | Conceptual ER diagram |
| [Lifecycles](domain/lifecycles.md) | State transitions and guards |
| [Invariants and events](domain/invariants-events.md) | Business invariants, transactions, conceptual events |
| [Traceability](domain/traceability.md) | Feature mapping and desk walkthrough |

Core rules: tenant isolation; explicit units and periods; no silent zero; versioned provenance; immutable submitted and published revisions; dependent approval invalidation; separate actual/estimated/missing basis. The [business playbook](../playbook/README.md) governs semantics; [engineering playbook](../engineering/playbook/domain-design.md) governs design procedure. Open questions and practitioner review remain pending. No stack, physical schema or messaging technology selected.
