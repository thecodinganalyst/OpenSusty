# UX/UI design-first development

Status: proposed for owner review, 2026-12-17. Applicable to user-facing product functionality; not an additional deployment or orchestration system.

1. Read product vision, MVP, business walkthrough, domain model, feature catalogue and relevant acceptance/authorization specifications. Identify persona, task and outcome, scope, evidence and unknowns.
2. Map user journeys and handoffs, including alternate/denied/empty/error/loading/stale states. Use the ten-stage business playbook as a guide, not a rigid wizard. Explicitly show tenant, entity/facility and cycle context where relevant.
3. Design information architecture, accessible wireframes and component conventions. Record screen IDs, role/action restrictions, required inputs/units, validation, revision transitions, evidence and F/PB/scenario references. Review requirements ambiguities with owner.
4. Prototype with synthetic fixtures only in the independent [prototype](../../prototype/README.md); no real credentials, network services, regulatory decision engine, uploads or production access. Represent incomplete data rather than zero. Clearly label illustrative calculations, source gaps and unsupported disclosures. Test keyboard/focus, responsive layouts and critical paths.
5. Conduct task-based review with target roles and product owner; record actual observations and unresolved design risks. Reconcile requirements and traceability (do not mark implementation complete). UX-13 is the product-owner acceptance/resumption checkpoint; practitioner and licensing reviews remain separate release gates.
6. After explicit resumption, implement focused vertical slices using accepted screen designs and requirements; preserve server-side authorization, audit and revision invariants. Revisit designs when research or usability findings change requirements; never directly promote mock security or data to production.

A design PR is done when its scoped artefacts, traceability, review evidence and applicable checks are recorded. UX acceptance is not a waiver of existing engineering definition of done, merge checks, security, budget or production release gates.
