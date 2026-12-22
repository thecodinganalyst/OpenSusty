# UX-06 — Dashboard, reporting plan and boundaries

Candidate interactive wireframes v0.4, 2026-12-18. [Live preview](https://www.thecodinganalyst.com/OpenSusty/#plan), [role journeys](../journeys/role-journeys.md), [screen registry](../information-architecture/navigation.md), [design system](../design-system/README.md). F02–06/F13, PB-01–05/07, issues #58–61. This is a planning simulator, not a production requirements completion or approval.

## Layout and interaction

S01 overview: workspace/cycle → next electricity action (missing / awaiting review / changes requested / approved) → approved-month coverage and illustrative recorded emissions → unresolved applicability → planning gaps with next-action links. No traffic-light compliance score. After December approval the electricity gap closes alone, not the plan or inventory.

S03 reporting plan: stable #plan route, Coordinator only; four labelled section buttons, persistent simulation revision/status, responsive panels. Wireframe reading order:

| Section | Main content | Next action / states |
|---|---|---|
| Checklist | Fixed Meridian FY2026, candidate reporting objective, checklist and responsible roles | Explore voluntary appendix / GRI / ISSB / undecided; review setup, screen topics, sources, tasks, gaps; record sample review request; current/historical requests |
| Materiality | Topic selector, parallel impact/financial panels, evidence and proposed disposition | Missing evidence stays unresolved; sample note enables further assessment or proposed screened out with synthetic rationale; consultation still missing |
| Boundary & sources | Entity, site, period, control evidence, draft revision, versioned sample source table | Unknown or sample operational control proposal; diesel L, electricity kWh, refrigerants unscreened, unsupported process/thermal source, Scope 3 all unscreened; never exclude based on incomplete evidence |
| Gap register | Explicit status, owner and next action for each unresolved item | Navigate to relevant screen; new revision opens review gap; December submission isn't approval |

Coordinator owns proposed plan only; contributor lands on assigned requests with no planning access, reviewer on assigned revision queue, approver/assurance on illustrative results, publisher/viewer/admin on existing scoped routes. Deep links from non-coordinator roles show neutral denial; no other tenant data. Actual plan reviewer confirmation and access enforcement deferred to UX-09/11 and production IAM. Role switch and reset remain the preview controls. No real invitations, data input, external network, or storage; all draft state is in-memory.

Boundary editing cannot silently reinterpret existing activity data. The fixed seed is illustrative boundary v1; plan rN is a separate draft. Review requests snapshot plan facts and profile revision, are idempotent for exact revision, and become historical when either changes. No approved boundaries/assessments exist here and recorded sample emissions stay illustrative. A new request does not grant approval. No claim of full materiality, annual inventory, disclosure coverage, licensing or compliance.

## Traceability and design verification

| Source | UX evidence / remaining constraint |
|---|---|
| F02–03 / PB-01–02 / ON-01–14 | Fixed cycle, applicability unresolved, profile-review linkage. Other jurisdictions, classification and statutory dates not evaluated. ON-12 changes reopen review; ON-13 visible unsupported mapping. |
| F04 / PB-03 / MAT-01–06 | Unknown stays unresolved, separate lenses, screened-out proposal cannot suppress tasks, consultation gap, revision history, no full assessment/export. Actual stakeholder and finance inputs and independent approval deferred. |
| F05 / PB-04 / GHG-02–04/17 | One entity/site, source register with units, unknown control, separate draft vs historical seed; alternative boundary calculations and actual approval invalidation not implemented. |
| F06 / PB-05 / DC-26, RP-05 | Sample definition v1, candidate framework selection and mapping gap; not a live mapping catalogue. |
| F13 / PB-07 / GHG-18 | All 15 Scope 3 categories unscreened, no automatic exclusion or consumption estimate; individual category screening UX remains UX-08. |
| F07 / PB-06 / GHG-14 | Coverage 11/12 to 12/12 only on reviewer approval; unresolved boundary and unsupported sources remain. |

Tests: plan-model.test.ts exercises missing evidence, independent topic/lens records, role mutations, snapshot/reopen/reset, dynamic gaps; tests/plan.spec.ts probes screen changes, keyboard controls, 320/375/768/1440 widths, role denial, and handoff. Existing UX-04/05 regression tests apply. Local build and 15 unit tests succeeded; local Playwright runner could not launch installed Chromium wrapper because its binary is absent. CI browser tests required before merge. Synchronous state has no simulated loading delays; real async/error/retry, multi-entity/cycle editing, approved factor/definition/edition selection, actual review and export remain future design or production work. Practitioner #91, licensing/research and user validation UX-13 unchanged.

## Guided annual materiality review (U-05, 2026-12-21)

Six topics × two lenses × two original yes/no/not-sure questions. Positive answers suggest further assessment, two no answers suggest review for low relevance, incomplete/unknown answers without a positive signal remain unresolved. Answers alone never decide materiality; sample evidence plus an explicit proposal is required; screening out with positive/unknown/missing answers is blocked. Answer changes invalidate the sample evidence and proposal for that lens. Existing consultation, inventory and regulatory gaps remain.

Materiality review year starts FY2026. Starting the next year snapshots the current draft (year, plan/profile revision, answers, evidence, proposals), opens blank answers and unresolved dispositions, and displays prior answers as read-only references. Old review requests retain their own facts and become historical after changes. This demonstrates annual materiality reassessment only; all other synthetic application cycle data remain FY2026. Full multi-cycle persistence, actual evidence/consultation and independent review remain deferred. MAT-01–06, F04/PB-03; no licensed standards content or compliance decision.

## Detailed assessment and independent review preview (U-06, 2026-12-21)

Plain-language labels distinguish supporting evidence, proposed screening outcome and proposed assessment outcome. Both lenses can open a detailed assessment after a screening proposal, including significance, likelihood, impact scope/remedy or financial horizon/risk/opportunity, fictional consultation and evidence rationale. Explicit material/not material proposal, all answered screening questions and notes required before requesting review; no scoring threshold or automated materiality determination. The assigned Reviewer persona uses the existing review queue (other access scenarios denied) and must provide rationale to confirm or return the current submitted revision. Prior submission/decision snapshots remain in the assessment history; edits, profile revision changes, framework or boundary changes reopen affected review; annual rollover archives all assessments and decisions, never carries an approval forward. The coordinator sees sample confirmed outcomes as planning references only; inventory and legal gaps remain. Actual approvals, reporting applicability, full framework-specific materiality (F21) and governance remain deferred. All data are fictional and in memory. MAT-01–06, F04/PB-03; proposed UX refinement, not a methodology or production scope change.

## Guided evidence and investigation (U-07, 2026-12-22)

Supersedes the two-state evidence selector and prerequisite for investigation above. Each topic/lens records a supporting explanation and links zero or more immutable fictional evidence metadata records (category, title, stable ID, period). Shared materiality catalogue seeds examples and allows adding fictional records or reusing them across lenses/topics/years. Prior-year references are marked for revalidation; current links and notes start blank each year. The detailed assessment displays the linked evidence without re-entry, and submitted review events and annual archives retain the original reference metadata and notes. Any evidence edit invalidates current review; a low-relevance proposal is reopened. Changing screening answers removes associations and notes, not catalogue records. A positive answer suggests investigation; use the suggested outcome explicitly or select further assessment with incomplete/uncertain evidence. Low relevance requires both answers No, a note and linked reference; no review submission without resolved answers, detailed rationale and preliminary support. Actual evidence adequacy, rights, practitioner review and obligations remain unverified.

Actual evidence upload, private storage, scan, authorization, cross-workflow links to emission calculations/disclosures and durable retention are future F08/F15 design/implementation, not delivered by this synthetic catalogue. No real data or network requests. MAT-01–06, F04/PB-03; U-07 prototype only, UX-13 remains pending.
