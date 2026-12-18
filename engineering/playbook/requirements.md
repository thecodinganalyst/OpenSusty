# Requirements to implementation
1. Identify F-ID, PB-ID, acceptance scenarios and scope priority. Read source requirements and relevant gap register.
2. Resolve ambiguity with owner; record assumptions and exclusions. Do not silently implement unresolved regulatory rules.
3. Create issue with user outcome, acceptance criteria, affected contexts, dependencies, security/data impact, test plan and documentation.
4. Review design and ADR impact; split into small vertical slices.
5. Implement tests and code, verify against acceptance scenarios, update traceability and submit PR.
Definition of ready: scoped outcome, testable acceptance, dependencies understood, relevant domain rules and source versions known, security risks considered, unresolved items explicitly blocked or excluded. A discovery issue may investigate unknowns but cannot imply production readiness.
Issue template: title; feature/playbook/scenario IDs; user story; in/out scope; business rules; dependencies; security; test plan; completion evidence.

## UX readiness

For user-facing slices, reference the accepted role journey, screen IDs, interaction and error/empty/loading/denied states, accessibility checks and applicable F/PB/scenario IDs before implementation. Confirm exact data/revision/scope requirements with owning contexts; UI design cannot relax security or approve methodology. Until the UX checkpoint in the [roadmap](../../docs/product-backlog.md) is accepted, new production features are deprioritised. Research and necessary maintenance remain separate.
