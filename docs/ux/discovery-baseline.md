# UX-01 — Persona and journey discovery baseline

Draft for product-owner review, 2026-12-17. Reviewed repository baseline at commit fcd0c921b3e2a4f9028c2866544fed6413e1f70f. This is a desk review of accepted definition artefacts, not user interviews or practitioner validation.

## Findings and sources

| Source | Design implication |
|---|---|
| [Product vision](../product-vision.md), #1 | First-time Singapore reporters need guided tasks, plain language, collaboration and explanations. Industry/size and user success measures remain hypotheses. |
| [MVP scope](../mvp-scope.md), #4; [feature catalogue](../feature-catalogue.md) | F01–19 cover guided climate inventory and partial appendix; P1 imports/reminders/SCIM/next cycle follow core slice. F20–21 deferred. No full GRI/ISSB, filing or assurance claim. |
| [Business walkthrough](../business-walkthrough.md), [ten-stage playbook](../../playbook/README.md), #2 | Use fictional Meridian Example Pte Ltd, FY2026, voluntary climate appendix; lifecycle can iterate. December electricity missing at first; do not zero-fill or imply full annual total. |
| [Domain contexts](../domain/context-map.md), [lifecycles](../domain/lifecycles.md), #5 | UI navigation need not mirror nine bounded contexts. Model explicit revisions, workflow guards, evidence, pinned factors, invalidation and immutable releases. |
| [IAM authorization](../iam/authorization.md), [acceptance](../iam/acceptance.md) | Roles can coexist but denies override; entity/facility/cycle/record grants constrain actions. Tenant/admin workspaces do not implicitly expose evidence, and publisher is distinct permission. |
| [Traceability](../requirements-traceability.md), [onboarding scenarios](../../playbook/examples/onboarding-acceptance.md) | Link screens to canonical ON/DC/GHG/RP/MAT/IAM IDs; rules remain draft. Design validation is not executable production scenario coverage. |
| [Engineering playbook](../../engineering/playbook/README.md), [technology standards](../../engineering/playbook/technology-standards.md) | React TypeScript/Vite and accessible, progressive workflows with status text; restrained teal/neutral direction is proposed, not final branding. |

## Role hypotheses and user tasks

Product vision's five roles are retained; admin, data owner, publisher and viewer follow IAM. Roles are permissions, not hard-coded account types.

| Role | First task / friction | Desired outcome / evidence | Scope caution |
|---|---|---|---|
| Sustainability coordinator | Understand obligations, create cycle, define plan; unclear terminology and boundaries | Reviewed plan and gaps, coverage, task ownership | Configured reporting scope only |
| Data owner / contributor | Find assigned fuel/electricity request, enter quantity/unit/date/basis and evidence; unsure what is required | Accepted submission or specific correction request | Assigned resource, no sibling entity access |
| Reviewer | Inspect submitted revision, factor method, evidence and exceptions | Finding or accepted review on exact revision | No own submission review by default |
| Management approver | Understand incomplete coverage and risks, approve exact revision | Decision with rationale/limitations | No implicit publish right |
| Publisher | Release approved current snapshot | Immutable release with limitations and provenance | Explicit consolidated report permission |
| Assurance practitioner | Trace a released number to method, inputs, factor and evidence | Read-only evidence index with exact revision | Time-limited, scoped access |
| Viewer | Read allowed reporting progress/outputs | Clear scope and limitations | Read-only, no evidence by default unless granted |
| Tenant admin | Invite members and manage scope/connection grants | Auditable membership changes | No blanket tenant data; no self-grant platform role |
| Platform admin | Provision tenant and initial admin | Audited setup | No implicit tenant evidence |

## Journey framing (first pass, not final IA)

| Stage / trace | Actor task and handoff | Required UI signal / exception |
|---|---|---|
| PB-01 / F01–02 | Admin invites, coordinator creates profile and FY | Invite expiry, scope, resume; missing facts |
| PB-02 / F03 | Coordinator reviews applicability and voluntary goal | Unresolved/manual review; dated rationale; no inferred exemption |
| PB-03 / F04 | Coordinator screens material topics | Distinct materiality lenses, gaps, not full assessment |
| PB-04 / F05 | Confirm entities, sites, sources and boundary | Excluded/unsupported and unresolved sources visible |
| PB-05 / F06 | Map definitions/disclosure checklist and assign owner | Coverage and versions, unsupported retained |
| PB-06 / F07–09 | Contributor submits evidence/data; reviewer sees queue | 11/12 electricity months; missing not zero; scope denial |
| PB-07 / F10–13 | Coordinator views pinned calculation and screening | Synthetic factor, partial total, separate scope/method; Scope 3 screening only |
| PB-08 / F14–15 | Reviewer resolves findings, approves exact revision | No self-review, stale invalidation, provenance |
| PB-09 / F16–18 | Approver reviews appendix, publisher releases | Limitations, revision, separate permission, immutable snapshot |
| PB-10 / F19 | Correction and improvement / next-cycle draft | Linked corrected revision; preserve historical release |

Returning contributor lands on assigned tasks rather than full lifecycle; returning coordinator sees current-cycle next actions. Consistent tenant and cycle context should be visible at sensitive boundaries. Role-specific routes and navigation are UX-02/03 work.

## First low-fidelity hypothesis

Coordinator home for Meridian, FY2026 (synthetic only):

```text
OpenSusty             Meridian | FY2026      Coordinator
Overview / My tasks / Reporting plan / Collection / Emissions / Review / Disclosures
Next action: Resolve missing December electricity bill
Reporting obligations: Unresolved (voluntary climate inventory)
Collection: Electricity 11/12 months; diesel 1/1
Scope 1: 2.7 t CO2e (synthetic methods; coverage limited to sample)
Scope 2: 4.0 t CO2e recorded, partial — annual total unavailable
Review: December request remains open
Disclosure: Draft climate appendix; limitations visible
```

Screen purpose: direct the coordinator to the missing data, not maximize decorative metrics. A disclosure preview must not infer readiness from a percentage alone. Visual styling and navigation remain design hypotheses for UX-03/04.

## Open design questions and owner

| ID | Decision / validation question | Responsible role | Gate |
|---|---|---|---|
| UXQ-01 | Who is the primary first-time reporter (size/sector, reporting experience) and how often do roles overlap? | Product / target users #90 | UX-02/13, GAP-12 |
| UXQ-02 | When do users first need organisation/entity/facility/cycle context and how should scoped switching behave? | Product/security | UX-03/11, GAP-09; #54/#55 |
| UXQ-03 | Can users interpret unresolved applicability and supported voluntary work without legal guidance? | Sustainability #94/#91 | UX-05; GAP-01 |
| UXQ-04 | How should materiality, boundary exceptions and disclosure gaps be explained without conflation? | Sustainability | UX-06/10; GAP-02/03/06/08 |
| UXQ-05 | Which unit/evidence explanations and validation are needed for contributors? | Contributor / reviewer | UX-07; GAP-05 |
| UXQ-06 | Can users distinguish actual/estimated/missing/zero and partial totals, factor version and method? | Practitioner #95–98/#91 | UX-08/09; GAP-03/04/08 |
| UXQ-07 | Who can approve/publish/correct under small-company segregation constraints? | Governance/security | UX-09/10; GAP-10; no policy change implied |
| UXQ-08 | What accessible export and evidence navigation is needed for assurance? | Assurance/product/security | UX-10/13; GAP-11 |
| UXQ-09 | Frequency of keyboard/mobile use; success metrics and target benchmarks? | Product / target users #90 | UX-04/13; GAP-05/12 |

These supplement rather than close the canonical gap register. Keep #90 and #91 independent. Reconcile findings after reviews.

## Proposed usability tasks

Observe without coaching: coordinator starts a plan and explains unresolved obligations; contributor submits assigned electricity bill and corrects unit; reviewer requests correction and approves new revision; approver identifies incomplete coverage; publisher finds release and correction history; assurance traces sample factor and evidence; admin invites user without broadening grants. For each record role, completion, time, assistance, errors, comprehension and accessibility issues; establish benchmarks with users rather than invent targets. No sessions performed.

## Next step

Owner reviews role hypotheses, journey scope and fixture. UX-02 expands handoffs and alternate paths; UX-03 derives navigation and screen inventory. No production code or external research acceptance implied.
