# Prioritised implementation backlog
Proposed epics, not yet GitHub implementation issues. Sequence by dependencies and demonstrable outcomes; P0 core release gate, P1 planned MVP completion, P2 later.

| Milestone | Features | Depends on | Demonstrable exit |
|---|---|---|---|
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
