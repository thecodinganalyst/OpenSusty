# Prioritised implementation backlog
Implementation roadmap; GitHub issues now track the planned features. Sequence by dependencies and demonstrable outcomes; P0 core release gate, P1 planned MVP completion, P2 later.

| Milestone | Features | Depends on | Demonstrable exit |
|---|---|---|---|
| UX Design-first checkpoint | UX-01–13; F01–F19 design coverage | existing discovery baseline | accepted journeys, wireframes, interactive prototype and usability findings |
| M0 Design and guardrails | architecture, domain, security, test conventions | consolidated baseline | ADRs and reviewed design |
| M1 Foundation | F01, F15 audit foundation | M0 | tenant isolation, roles, migrations, CI |
| M2 Guided setup | F02–F04 | M1 | profile, cycle, applicability and screening gaps |
| M3 Boundary and catalogue | F05/F06/F13 | M2 | approved source register, versioned definitions |
| M4 Factors | F10 | M1, M3 | approved dataset release and pinned factor selection |
| M5 Data collection | F07/F08 | M3 | manual request-to-submission with evidence |
| M6 Scope 1 | F11 | M4/M5 | fuel and refrigerant calculation, synthetic regression |
| M7 Scope 2 | F12 | M4/M5 | location and applicable market methods |
| M8 Review and quality | F14/F15 | M5–M7 | approved revisions, findings, lineage, stale invalidation |
| M9 Reporting | F16–F18 | M8 | PDF/CSV appendix, release and correction |
| M10 MVP completion | F09/F19, F07 reminders | M5/M9 | imports, next cycle, regression and release review |
| M11 Expansion | F20/F21 | MVP | separate discovery and prioritisation |

Build minimal vertical slices early: manual electricity submission -> calculation -> review -> preview, then broaden coverage. Security, audit and tests accompany every slice, not postponed to M8/M10. Release gate: P0 and planned P1 accepted or explicitly re-scoped; verified factors/rules, practitioner review, security and usability checks. No dates estimated until architecture and capacity decisions.

## Active delivery priority (2026-12-17)

UX-13 product-owner acceptance of the navigable MVP prototype and explicit application resumption were recorded 2027-01-01 SGT in [PR #146 acceptance record](ux/validation/baseline-acceptance-2027-01-01.md). Upon guarded merge, resume M1 F01 with #54/#55 readiness (resource authorization before authenticated shell), then existing M1–M10 dependencies, mapping each slice to accepted UX screens and scenarios. Retain merged foundations, CI and security controls; do not recast existing implementation issues as completed, change priorities or waive #90/#91, research/licensing or release gates.

ESG research (#3, #93–102) proceeds in parallel. Research validation, licensing, practitioner review #91 and existing release gates remain mandatory; mock data does not approve a rule. Website #79–84 stays independent; no deployment or scheduling change implied. No new cloud resources; USD20/month combined cloud budget and USD10 GCP evaluation threshold remain.

## Incremental prototype validation

Owner authorized a free public synthetic-data preview. UX-02/03 define journeys and information architecture; bring the initial static React shell forward alongside UX-03/04 (#112), then publish reviewed additions for UX-05–11, integrate at UX-12 and validate at UX-13. The public website remains separate. Deploy only prototype/dist using GitHub Pages from reviewed main; check current Pages setup and personal website custom-domain redirect before enabling, never alter the personal site, domain or DNS. No paid service, production access, new cloud provisioning or scheduled orchestration. Record confirmed URL and browser smoke tests; deployment is not complete until verified.
