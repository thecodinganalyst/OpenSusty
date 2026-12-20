# UX-12: integrated Meridian preview

The deployed candidate is an independent React/TypeScript/Vite walkthrough, not fulfillment of production F01–F19. Start from the [public preview](https://www.thecodinganalyst.com/OpenSusty/); role switching and Reset demo are simulations. No API, actual authentication, real uploads, remote data sources or production services are part of this prototype.

| Requirement and playbook | Observed path and repeatable checks | Not proven here |
|---|---|---|
| F01; PB-06/08 | Platform/Tenant admin, invitations, recovery, scoped and denied access; admin and onboarding specs | Live federation, SCIM, credentials, server-enforced access |
| F02–03; PB-01/02 | Setup, saved unsigned draft, unknown obligations, revised facts; onboarding spec | Legal determination, real login or persistence |
| F04–06; PB-03–05 | Lenses, gaps, versioned boundary/source draft and example mappings; plan spec | Business validation and exhaustive production mappings |
| F07–09; PB-06 | Assigned December, evidence metadata, review and sample staged batch; collection and journey specs | Actual evidence upload, spreadsheet import, reminders |
| F10–13; PB-07 | Synthetic pinned factors, failed calculation, separate Scope 2 methods and Scope 3 screening; emissions spec | Approved factors, complete methodology, licensed data |
| F14–15; PB-08 | Findings, stale approval, scoped lineage and assurance read-only; approval spec | Production approvals and audit stores |
| F16–18; PB-09 | Draft/release/redaction/correction and original version retrieval; report spec | Real export, filing and external publication |
| F19; PB-10 | Linked next-cycle improvement proposal; report spec | Live execution of improvements |
| Cross-cutting | Integration spec traverses all nine persona landings at 390px, verifies keyboard skip focus, denied direct route, seeded reset and no backend or external requests | Comprehensive accessibility and user testing |

Verification: install the committed lockfile via `npm ci`, run `npm test`, `npm run build` and `npm run test:e2e` in prototype/. Record exact-head Foundation, Infrastructure and Prototype runs on the PR and confirm the post-merge Pages build and public preview separately. Acceptance with people is not established by passing tests; UX-13 records walkthrough results and the separate resumption decision.
