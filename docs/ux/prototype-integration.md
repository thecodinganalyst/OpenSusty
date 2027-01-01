# UX-12: integrated Meridian preview

The deployed candidate is an independent React/TypeScript/Vite walkthrough, not fulfillment of production F01–F19. Start from the [public preview](https://www.thecodinganalyst.com/OpenSusty/); role switching and Reset demo are simulations. No API, actual authentication, real uploads, remote data sources or production services are part of this prototype. Local fictitious CSV/TSV factor parsing is browser-only.

| Requirement and playbook | Observed path and repeatable checks | Not proven here |
|---|---|---|
| F01; PB-06/08 | Platform/Tenant admin, invitations, recovery, scoped and denied access; admin and onboarding specs | Live federation, SCIM, credentials, server-enforced access |
| F02–03; PB-01/02 | Setup, saved unsigned draft, unknown obligations, revised facts; onboarding spec | Legal determination, real login or persistence |
| F04–06; PB-03–05 | Annual questionnaires, both lenses, reusable fictional evidence, entity/facility dropdowns, guided six-step plan and exact source gaps; plan spec | Business validation and exhaustive production mappings |
| F07–09; PB-06 | Revision-bound generated collection plan, assignments, source-specific fictional data entry/review plus fixed December and staged batch; plan, collection and journey specs | Actual evidence upload, spreadsheet import, reminders |
| F10–13; PB-07 | Standalone synthetic source/edition intake, mapping, review, exact matching and version comparison; collected-data run + fixed inventory separately, failed calculation, separate Scope 2 methods and Scope 3 screening; factors, plan and emissions specs | Approved factors, complete methodology, licensed data |
| F14–15; PB-08 | Findings, stale approval, scoped lineage and assurance read-only; approval spec | Production approvals and audit stores |
| F16–18; PB-09 | Draft/release/redaction/correction and original version retrieval; report spec | Real export, filing and external publication |
| F19; PB-10 | Shared annual reporting cycle and linked fixed-release improvement proposal; plan and report specs | Live execution of improvements |
| Cross-cutting | Integration spec traverses all nine persona landings at 390px, verifies keyboard skip focus, denied direct route, seeded reset and no backend or external requests | Comprehensive accessibility and user testing |

Verification: install the committed lockfile via `npm ci`, run `npm test`, `npm run build` and `npm run test:e2e` in prototype/. Record exact-head Foundation, Infrastructure and Prototype runs on the PR and confirm the post-merge Pages build and public preview separately. Acceptance with people is not established by passing tests; UX-13 records walkthrough results and the separate resumption decision.


2027-01-01 technical assessment: see [UX-13 acceptance record](validation/baseline-acceptance-2027-01-01.md) in PR #146 for merged feedback, live results and explicit owner acceptance/resumption on 2027-01-01 SGT. Generated-data runs are deliberately not used by fixed-inventory approval/release. U-18 targeted clarification in PR #146 explicitly labels the two calculation paths, fixed-sample packet/disclosure lineage and direct fixed-sample approval handoff; the guided-plan browser regression checks the separation. Actual generated-data approval/release integration remains on the existing production backlog. Do not imply end-to-end production reporting readiness or target-user/practitioner sign-off.
