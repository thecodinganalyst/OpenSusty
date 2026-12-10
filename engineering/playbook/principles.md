# Engineering principles
- Prefer simple, cohesive modules and explicit dependencies; do not introduce distributed services without justified ADR.
- Business rules live in domain/application services, not UI or AI prompts. Use deterministic decimal calculations, explicit units and versioned inputs.
- Tenant isolation, authorization, provenance, missing-versus-zero and immutable published snapshots are non-negotiable invariants.
- Design for first-time reporters: plain language, progressive disclosure, accessible interaction, actionable errors.
- Prefer established libraries and minimal custom code; evaluate maintenance, licensing, security and cost.
- Keep changes small, reversible where possible, and traceable to requirements. Avoid speculative abstractions.
- Preserve historical revisions; never silently rewrite approved records.
- Test behavior, not implementation trivia. Automate recurring checks; disclose verification gaps.
