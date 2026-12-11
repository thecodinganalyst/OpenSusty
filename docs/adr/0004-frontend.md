# ADR-0004: Frontend stack
Status: Accepted (direction; validation gates remain)
Date: 2026-12-11
Decision owner: project owner
## Context
Guided workflows, professional appearance, low custom CRUD effort.
## Options considered
React Admin/MUI; Next.js; React + Refine + Ant Design.
## Proposed decision
React TypeScript SPA, Vite, Refine and Ant Design, subject to compatibility/license check and guided workflow prototype. Custom wizard screens only where needed.
## Consequences and tradeoffs
Static hosting; reusable CRUD; avoid unnecessary SSR. Accessibility requires testing, not assumed from library.
## Verification and rollout
Prototype onboarding and mobile data request; pin stable versions; evaluate bundle size and keyboard navigation.
## Open questions
Owner accepted architectural direction 2026-12-11. Candidate components and validation gates remain open; no cloud provisioning authorized.
