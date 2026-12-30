# UX-07 — Data collection and evidence management

Candidate v0.5 · 2026-12-19. [Live prototype](https://www.thecodinganalyst.com/OpenSusty/#tasks), [journeys](../journeys/role-journeys.md), [registry](../information-architecture/navigation.md), [design system](../design-system/README.md). F07–09 / PB-06 and PB-08, #63/#64/#72/#73; canonical [DC-01–26](../../../playbook/examples/data-collection-acceptance.md). Design only: no real uploads, spreadsheets, notifications, credentials, storage, server-side authorization or production changes.

## Screen flow
| Screen / persona | Wireframe reading order and interaction |
|---|---|
| S04 coordinator | scope and sample clock → month coverage → December request / owner / due date / workflow state / overdue → sample assignment controls, P1 reminder eligibility. One fixed task; no duplicate generation. Unassign/reassign only before submission or after returned. |
| S04 contributor | assigned request only → coverage context → open task. Unassigned December hides details and direct S05 shows neutral unavailable state. |
| S05 contributor | scope/period/due → basis actual/estimated/explicit zero/missing → quantity / sample method / source unit / overlap check → sample evidence metadata / scan state → save draft or submit → submission history. Missing draft never counts toward coverage; zero is explicit and valid; estimates require method. Pending scan allows submission but prevents evidence viewing and approval. Rejected evidence blocks submission. Return for changes creates a new revision on resubmit; previous inputs retained. |
| S05 P1 staging | select fixed synthetic batch → preview every row/error → confirm valid batch as draft only (no approval). Repeated batch or existing draft rejected without duplicates/overwrite. Invalid unit, duplicate, formula/macro, restricted row and changed approved row are separate samples; all rows rejected together. Changed approved value shown as proposed revision requiring separate review, not overwrite. |
| S06 reviewer | exact submitted revision + basis/method → allowed sample metadata or neutral restricted/pending denial → approve cleared evidence or return for changes → history. No self approval, stale revision guarded by model. |

Demo clock fixed 20 Jan 2027; sample deadlines Jan 15 and Jan 31. Overdue separate from workflow state; P1 reminder eligibility only (suppressed after submission/approval; none sent). Cancel with reason/audit and denominator update remains a future production design extension: fixed December fixture cannot remove a required reporting period. Coverage remains 11/12 until approval; estimated basis labels flow to illustrative emissions and dashboard; report lineage UX-09/10 remains deferred. No actual scan, file download or formula execution. Retain synthetic approved November record on changed-value preview; no other tenant details. Session-only reset restores assignment, draft, history, coverage.

## Traceability
| Scenario | Evidence / boundary |
|---|---|
| DC-01–04 | Fixed distinct month seed, saved incomplete draft, missing not zero; explicit actual zero accepted. Generation idempotency design only, no generator. |
| DC-05–08 | Method required, approved estimate labelled, reject invalid unit/overlap; no conversion. |
| DC-09–12 (P1) | Atomic fixture preview and staging rejection, retry no duplicate, changed row requires separate revision, no executable spreadsheet content. |
| DC-13–17 | Pending scan approval/evidence blocked; neutral scope denial; separate reviewer; correction retains prior values, expected revision guard. Not real security/concurrency. |
| DC-18–19, DC-24–26 | Approved-input or factor changes, run/release invalidation and lineage remain UX-08–10/production, no overwrite or new factor here. |
| DC-20–23 | Overdue derived and P1 reminder suppression; cancellation noted above; unsupported disclosure gap maintained in UX-06. |

Tests: collection-model.test.ts validates role, overdue, draft, quantity/method, pending and restricted evidence, revision and batch guards; collection.spec.ts exercises assignment/reassignment, draft resume, pending evidence, returned input, atomic import and narrow layout. Existing UX-04–06 regressions apply. Local unit/build/audit and exact-head GitHub CI required. UX-13 actual user testing, #91 practitioner, licensing and all production security/quality gates remain untouched.

### U-10: Potential source collection handoff

The shared proposed-task view shows refrigerant equipment and preliminary record status from the current boundary snapshot. Suggested evidence: equipment type/count, refrigerant type and charge, control/servicing responsibility, service/repair and refrigerant additions, installation/disposal/recovery records. No recorded leakage still requires assessment. This preview neither assigns a request nor enters a quantity or computes emissions; existing sample request/calculation/review fixtures remain independent. Actual quantities, method choice, boundary/evidence review and practitioner approval remain gated.

### U-12: Generated sample evidence requests

Coordinator configures candidate task frequency (monthly/quarterly/annual), sample contributor and 15/30-day deadline after each period. Current proposal required. Generate one request per source/period once per current plan/profile revision; subsequent revisions render older batches historical and non-actionable. Independent contributor submits fictional evidence notes, assigned reviewer returns or confirms sample evidence review; event history retained. No actual quantities, files, approval, reminders, emissions or production requests; fixed December sample remains independent to preserve existing calculation/review lineage. Repeated periods in historical revisions are not counted as current requests. Draft configuration persists in memory only. No real allocation or approval implied.


### U-13b: Source-specific generated activity drafts
Extends U-12 with fictional electricity (kWh), stationary fuel (sample diesel/petrol L or natural gas m³), vehicle fuel (sample diesel/petrol L) and refrigerant additions (kg added, identified refrigerant or Unknown). Fuel type determines displayed unit; no conversion or factor selection. Non-negative finite decimal entries, explicit zero distinct from missing, estimate method and evidence note required, and contributor confirms period/overlap check (not automated reconciliation). Refrigerant additions are not measured leakage; separately record no additions recorded or records unavailable with no quantity and no zero inference. Unsupported methods and Scope 3 candidates remain nonnumeric investigations. Assigned sample Reviewer sees submitted values/evidence and returns or confirms the sample evidence review with rationale. History retains submitted, returned and reviewed activity snapshots; corrected submission does not overwrite prior values. Status counts/filter show current sample requests; historical batches cannot be acted on. No real upload, saved incomplete draft across navigation, real multi-user controls, factor calculation, approved coverage, mixed fuel/refrigerant records within one request, provider data, full GHG method or production approval. Existing fixed December fixture remains independent. DC-01/04–05/07–08/13–17 and F07–09/PB-06 candidate UX only; #121 and practitioner/licensing gates unchanged.


### U-13c handoff
From generated data collection, Coordinator can open the separate collected-data calculation workspace after sample review. Only eligible compatible reviewed activity records enter a synthetic illustration; unsupported investigations, incomplete review and absent quantities remain findings. See UX-08 U-13c. Does not alter the fixed December example, actual request approval, approved coverage or reporting release. No external factor use.


### Shared annual period
U-14 makes current generated requests depend on the same year as the profile and boundary. A new reporting year starts with no current batch; earlier batches remain historical, and the fixed December FY2026 task and review controls are unavailable after rollover. Generate new requests only after recording a new boundary proposal. No prior evidence or approval is carried forward.
