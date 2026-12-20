# RES-10 — Interim research reconciliation and decision register

2026-12-18 SGT (supersedes interim 2026-12-17 record) | #102 / parent #3. **Interim**, updated with merged bounded research evidence; independent verification and substantive acceptance remain pending. No definition-of-done or gap closure asserted. This is an original project traceability record, not a substitute for official standards, the canonical [requirements traceability](../../docs/requirements-traceability.md) or [discovery gap register](../../docs/discovery-gap-register.md). PR #92 has merged; this revision reconciles its evidence snapshot without closing any gaps. Final RES-10 must reconcile it once dependencies and reviewer decisions are available.

## Deliverable evidence index

| Research | Research source/PR | Feature / scenario family | Remaining evidence |
|---|---|---|---|
| RES-01 #93 | #103, [knowledge conventions](../README.md) and [template](../templates/research-record.md) | All | Foundation merged; no runtime approval. |
| RES-02 #94 | [#104 merged](https://github.com/thecodinganalyst/OpenSusty/pull/104), [Singapore source record](../frameworks/singapore-initial-review.md), [19 cases](singapore-applicability-cases.md) | F03 / PB-02 / #57 / ON-01–14 | SGX/ACRA primary sources recorded; operative non-listed rule, commencement, local standards and legal judgement pending. |
| RES-03 #95 | #105, [boundary research](../frameworks/ghg-protocol/boundary-research.md) | F05/PB-04/#59; GHG-02–04/17 and related | 22 synthetic cases; integrated dependency review #129 merged, approval of consolidation, joint-control/lease and base-year criteria outstanding. |
| RES-04 #96 | #106, [factor sources](../emission-factors/source-evaluation.md), [factor controls](../methodologies/emission-factor-management.md), [cases](../emission-factors/selection-cases.md) | F10/PB-07/#62; GHG-07/13–15 and related | 8 sources, 14 desk cases; [source decision register](../emission-factors/mvp-source-decision-register.md) merged #129; field-level rights and eligibility, checksums, GWP, factor QA and steward decision pending. SEFR restricted. |
| RES-05 #97 | #107, [Scope 1](../methodologies/scope-1-research.md) | F11/PB-07/#65; GHG-01–07/13–17/20 | 12 synthetic cases; #129 supplements handoff and cases; licensed/valid factor and method coverage, practitioner and real-data review. |
| RES-06 #98 | #108, [Scope 2](../methodologies/scope-2-research.md) | F12/PB-07/#66; GHG-08–10/13–17/19 | 13 synthetic cases; #129 supplements handoff and cases; market, certificate, residual-mix, thermal and current-method approval outstanding. |
| RES-07 #99 | [#123 merged](https://github.com/thecodinganalyst/OpenSusty/pull/123), [IFRS research](../frameworks/ifrs-s1-s2/partial-disclosure-research.md) | F04/F06/F16 / PB-03/05/09 / #58 #60 #69; MAT/DC/RP | 7 synthetic cases; #94 remains open, exact clause review, rights/coverage and practitioner. |
| RES-08 #100 | #124 merged, [GRI research](../frameworks/gri/partial-disclosure-research.md) | F04/F06/F16 / PB-03/05/09 / #58 #60 #69; MAT/DC/RP | 8 synthetic cases; publication-date/sector edition, rights, full materiality and practitioner. |
| RES-09 #101 | #125, [Scope 3 screening](../methodologies/scope-3-screening-research.md) | F13/PB-07/#61; GHG-18/RP-04 and related | 15 category prompts and 12 scenarios; no computation. Boundary, reviewer and full category methods deferred. |
| RES-10 #102 | This updated provisional review | All impacted features / #3 #91 #92 | Final cross-check all source editions/URLs/rights, precise clause map, decisions, canonical coverage and gaps after dependency evidence. |

## Cross-framework decisions (candidate controls)

| ID | Required distinction / decision | Evidence and scope |
|---|---|---|
| REC-01 | Applicable legal/local profile vs voluntary framework; effective-date basis per edition. | For IFRS 2025 GHG amendments, annual periods beginning 2027-01-01 (early application may be disclosed); GRI 102/103 publication on/after 2027-01-01 (early use encouraged). Local Singapore phase-in is a distinct rule, not inferred from global edition. |
| REC-02 | Separate impact and financial lenses, materiality judgement and mandatory applicability; no generic score. | PB-03, RES-07/08 and MAT-01–06. Missing evidence unresolved. |
| REC-03 | Reconcilable financial-reporting group, GHG inventory perimeter and framework disclosure disaggregation. | RES-03/07/08, DC-26, RP-05. Reuse metric only when scope, time, units, gas coverage, method and required breakdown align. |
| REC-04 | Gross Scope 1, location and market results separately, category screening not numeric Scope 3. | RES-05/06/09, GHG-19/20/18, RP-01–04. Do not sum location plus market totals or net offsets. |
| REC-05 | Rights and provenance independent of method correctness; no source import or branded/compliance output without permission. | Factor register RES-04; [IFRS licensing](https://www.ifrs.org/products-and-services/sustainability-products-and-services/ifrs-sustainability-licensing/) and [GRI software licensing](https://www.globalreporting.org/reporting-support/reporting-tools/get-your-software-tools-licensed/). Source rights reviewed only, no permissions granted. |
| REC-06 | Historical results and approval states immutable; new edition, factor or materially changed data triggers a separately reviewed version. | GHG-15/17, DC-18/24, RP-12–16. No migration of approved snapshots silently. |

## Open decision and gap tracker (not canonical edits)

| Gate | Decision | Evidence required | Owner role / due gate |
|---|---|---|---|
| GAP-01 | Establish exact applicable legislation, commencement, accounting-size basis, entity/exemption and filing/assurance scenarios. | Primary operative provisions, issued local standards, dated official SGX rules, legal sign-off; if unavailable maintain manual unresolved. | Legal/sustainability; before production F03. |
| GAP-02 | Own framework-neutral approach vs written third-party licences; no implementation based on unlicensed protected material. | IFRS/GRI source licence decision and use scope; permitted mapping/branding, exact edition clauses and partial disclosure review. No purchase/outreach unless authorized. | Product/rights/sustainability before F06/F16 framework-specific features/claims. |
| GAP-03 | Approve boundary, factor/GWP basis and calculation policy with worked independent check. | Practitioner-approved control/equity, lease, base-year significance, gas coverage, chosen methods and independent repeatable calculations. | GHG practitioner and owner before F05/F11/F12. |
| GAP-04 | Approve actual lawful factor release/rows before ingest. | File-specific rights, attribution and permitted storage/redistribution/SaaS scope; exact version/raw hash, provenance, validity/unit/gas/lifecycle and quality checks. | Data steward/rights reviewer before F10. |
| GAP-05 | Practitioner and target-user walkthroughs, separate from software CI. | Documented review outcomes #90/#91, mitigations and actual representative trial. | Product/sustainability; MVP release. |
| GAP-06 | Full impact/financial materiality deferred. | Approved full-framework processes, evidence/consultation methodology and rights; initial screening retained. | Sustainability, P2 only; F04 screening separately gated. |
| GAP-07 | Full value-chain calculation deferred; screening 15 categories is not full inventory. | Category-specific validated methods and licensed data, financing/lifetime/use and optional boundaries. | Practitioner, P2/F20; F13 screening review. |
| GAP-08 | Decide initial supported method coverage and unresolved recipes. | Process gas, purchased thermal, direct-line, market contract/claims and fallback data evidence; explicitly unsupported cases and remediation. | Practitioner before F11/F12. |
| GAP-13 | Convert accepted synthetic specifications into executable application tests; no inflation of canonical counts. | Trace test files and exact CI head, method approval/edge-case coverage, real-data verification; coordinate UX workstream. | Engineering before release. |

Other gaps remain in the canonical register; no changes or closure to GAP-09–14 inferred from ESG research. A merged research artifact is not production release evidence. Do not use unsupported rights as reason to erase applicable requirements.

## Coverage check and completion plan

Repository check repeated 2026-12-18 on main after #92 and the later evidence pack: ON=14, GHG=20, DC=26, RP=20, MAT=6 (86 canonical business specs) and separate IAM=38 (124 draft specs total). Counts derived from distinct IDs in source files; documentation tests are not executed test suites. Supplementary research cases use their own IDs and map onto canonical scenarios; they do not expand canonical totals. Example sources: [onboarding](../../playbook/examples/onboarding-acceptance.md), [GHG](../../playbook/examples/ghg-acceptance.md), [data](../../playbook/examples/data-collection-acceptance.md), [reporting](../../playbook/examples/reporting-acceptance.md), [materiality](../../playbook/03-materiality-assessment/materiality-screening.md), [IAM](../../docs/iam/acceptance.md).

Before #102 can be completed: (1) reconcile all qualified RES-02/07 evidence and reviewer decisions; (2) verify all source editions and exact clauses, review rights/limits and decisions and reconcile actual statuses; (3) add approved requirement-level mapping and acceptance coverage with no duplicate IDs, preserve unresolved gaps in canonical register against the merged #92 baseline; (4) obtain #91 independent review and resolve material legal/licensing/methodology decisions, distinguish deferrals and exceptions; (5) verify latest checks and relevant links, then reassess parent #3 acceptance. No inference that all gates must close for publication of a provisional source research record. All applicable production, practitioner and licensing gates survive any research merge.

## Cross-framework reuse worksheet (project research only)

Use the canonical generic record and [BR-DEP-001/v1 integrated dependency review](res-03-06-dependency-review.md) to determine compatibility, not a framework label or copied standards catalogue. Source references below are pointers to original research identifiers, not statutory or licensed disclosure mappings.

| Generic record | Research pointers | Shared inputs | Unresolved or differing coverage |
|---|---|---|---|
| Direct emissions | I-M03/04, G-M03 | Gross amount, activity, boundary, period, factor and gas/GWP revision, evidence | Gas/biogenic detail, base year, method and accounting-perimeter disaggregation require verification; no complete disclosure claim. |
| Purchased energy / emissions | I-M03/06, G-M04/08 | Raw energy and units, physical location result, separate contractual evidence and market result, provenance | Distinct framework outputs, energy consumption vs emission totals, separate gas/boundary requirements; never sum methods or assume identical coverage. |
| Value chain screening | I-M07, G-M05; RES-09 | Category, evidence, disposition, reason and gap | No quantity from screening; financed emissions, full calculation and relief decisions remain unresolved. |
| Materiality and applicability | I-M01/02, G-M01/02 | Entity/topic evidence, financial period, reviewer | Distinct financial/impact lenses, sector applicability, and legal-profile evidence; no shared generic score. |
| Revision and approval | I-M09, G-R01/R08 | Versioned profile, approval, historical report and changed facts | IFRS period-start and GRI publication-date transition differ; no automatic migration or statement of compliance. |

Every proposed reuse must preserve the source record revision, period, entity/perimeter, units, gas/GWP, approved method and evidence; if a framework-specific requirement, permission or coverage is unverified, keep the mapping candidate and its fulfilment unresolved/partial. #99/#100 and #91 remain review gates; no imported standard tables, branding, runtime rule or licensed content.

## Research evidence and maturity update

- #129 merged: four research files only, seven integrated synthetic cases, roadmap/glossary seed and factor decision register. Source-checked, not interpretation/rights/production approved.
- #104 merged: seven research files, 19 synthetic desk cases, 14 canonical ON specs unchanged. Non-listed law, exemptions, assurance and issued local standards remain unresolved; legal/practitioner and rights review pending.
- [Research roadmap](../research-roadmap.md) tracks lightweight glossary and version-change conventions; update with actual source edition/date, impacted rules and reviewer disposition, not scheduled automation.
- #123 merged: two research files, seven synthetic cases and bounded RES-02/03–06 dependency evidence. Exact licensed clause, legal/rights and practitioner validation still pending.
- The #92 baseline is now merged; append bounded evidence links in the canonical gap register and traceability (no closure, no new canonical scenario IDs or source acquisitions).

## RES-10 evidence cross-check v2 — 2026-12-18

Evidence increment [PR #132](https://github.com/thecodinganalyst/OpenSusty/pull/132) supplements prior research. The following tables distinguish desk case verification from application test and practitioner approval; all reviewer status remains pending. Merged evidence does not establish final RES acceptance.

| Source / case family | Candidate rule / trace | What is verified | Outstanding gate |
|---|---|---|---|
| [Artifact rights worksheet](../emission-factors/source-rights-review-v1.md) ER-T01–06 | ER-01/v1, F10/PB-07, GHG-08/09/13–15/17, #62, GAP-04 | Eight candidate source dispositions, specific metadata/rights terms, six desk specifications | Exact files/rows and hashes, legal/owner acceptance, data steward and method validation |
| [Practitioner review pack](scope-1-2-practitioner-review-pack-v1.md) PRAC-01–09 | S1-R01–08, S2-R01–08, GHG-01–10/13–17/19/20, F05/F11/F12, #59/#65/#66, GAP-03/08 | Nine fictional cases, arithmetic checked, five reviewer gates | Independent reviewer with actual representative data; approval of method/rights/perimeter/profile |
| [Framework rights and reuse](../frameworks/framework-rights-and-reuse-review-v1.md) FR-T01–06 | FR-R01/02/v1; F04/F06/F16; MAT-01/02/06, RP-01/02/04–06/09/12–14, DC-26 | Publisher licensing and dates; original generic evidence mapping and six desk cases | Legal/rights and exact licensed clause review, full materiality and coverage, practitioner |

Canonical unique scenario counts cross-checked on main: ON 14, GHG 20, DC 26, RP 20, MAT 6, IAM 38; total 124. Research desk cases are not executable tests, do not add canonical IDs and do not resolve production requirements. The first merged evidence-pack commit and its CI are recorded in #132. #102 and #3 remain open, pending final reviewer decisions and approved clause-level completeness.

## RES-10 evidence cross-check v3 — acquisition and first-cycle review

[PR #134](https://github.com/thecodinganalyst/OpenSusty/pull/134) adds source evidence and decision-ready acquisition design to the existing research baseline. [Singapore Scope 1 shortlist](../emission-factors/singapore-scope-1-source-shortlist-v1.md) provides eight source leads, distinguishes national inventory totals, legal GWP, and activity factors; no approved source. [Acquisition and versioning design](../emission-factors/factor-acquisition-and-versioning-v1.md) defines ACQ-01/v1, six supplemental desk cases and separation of code/data; #96/#62, GAP-04. [Meridian first-cycle review](meridian-first-cycle-review-v1.md) traces all ten stages, Scope 3 screening and eight reviewer gates; #91/#101/#102, GAP-01–08/13. Evidence is not a rights decision, actual ingestion, calculation approval or independent practitioner sign-off. No production/UX changes or new canonical IDs. Keep #102 and #3 open.

## RES-10 evidence cross-check v4 — actual private EMA acquisition

[EMA historical evaluation decision v1](../emission-factors/ema-historical-evaluation-decision-v1.md) supersedes the earlier no-download status for this single dataset: owner approved only private evaluation, official CSV acquired, 549 bytes, exact digest recorded, 16 unique observation years 2005–2020, four columns structurally checked. No raw rows committed, no method/steward/production approval. #96/#62/#98, GAP-04, GHG-13/14/15/17; current-year factor source, approved row-quality review and all independent gates remain pending. #94 statutory decisions, #95/#98 method, #99/#100 clause rights, #101 screening and #91 independent practitioner still block final #102/#3 acceptance. All 14 gaps open; 124 canonical specs unchanged.

## RES-10 evidence cross-check v5 — Singapore-first catalogue direction

[PR #136](https://github.com/thecodinganalyst/OpenSusty/pull/136) merged research-only SG-CAT/v1, [catalogue intake queue](../emission-factors/singapore-first-catalogue-v1.md), exact source pointers and two candidate control supplements; six supplemental desk cases. #96, #62, #98, GHG-13/14/15/17 and GAP-04. No new production factor or current-source acquisition; no approval of statutory, legal, practitioner, stewardship or output rights. All final #102/#3 gates remain open; preserve 124 canonical draft specs and all 14 gaps.

## RES-10 evidence cross-check v6 — prototype-only research scope

Owner declined provider enquiries and prioritized synthetic prototype on 2026-12-19. [PR #138](https://github.com/thecodinganalyst/OpenSusty/pull/138) merged [Meridian synthetic data fixture](../emission-factors/prototype-fixtures/README.md): 11 factor revisions, four toy runs, eight negative cases, 15 unresolved Scope 3 categories; 88 author data/desk checks passed. This is reusable research evidence, not runtime implementation or production readiness. #96/#62/#97/#98/#101/UX-08; GHG-01/05/07–10/13–20 and GAP-04/07/08. No broadening of exact historical EMA private evaluation; no new data files or provider enquiries. Source-specific, legal, method, independent reviewer and production decisions deferred; no closure, 124 canonical specs unchanged.

## RES-10 evidence cross-check v7 — actual open-factor staging

[PR #140](https://github.com/thecodinganalyst/OpenSusty/pull/140) merged at d3d9c04995651b1caa364d8f71274b7924a0679c: [intake v1](../emission-factors/open-factor-evaluation-intake-v1.md) records actual EMA SES 2026 tabular and DESNZ 2026 full/revised flat artifacts, exact SHA-256 and a private offline intake of 8,803 records (including 1,705 null UK factors); all non-selectable. Owner's later private evaluation authorization supersedes earlier no-new-acquisition direction only within this scope. No production import, public data pack, blanket licence, source steward/practitioner approval, or 2026 annual EMA GEF. Scope 2 uses distinct location/market boundaries; Scope 1 UK rows cannot be automatic SG defaults. Exact-head CI for #140 passed all five mandatory checks plus prototype verify; deploy skipped. #96/#62/#98/#91 and final #102/#3 remain open; 14 gaps and 124 draft canonical specifications unchanged.

## RES-10 evidence cross-check v8 — Singapore activity coverage and series definitions

[PR #143](https://github.com/thecodinganalyst/OpenSusty/pull/143) merged 2026-12-20 at `63f8c44b4488ac7b2e3fe71915ef39a8ef787abf`; exact head `7f70fe9fb69a25bcafa4cc1e4afc46b2c272a343` passed backend/frontend/container/terraform/bootstrap and prototype verify, deploy skipped. [EF-MAP/v1](../emission-factors/supplementary-source-mapping-v1.md) adds NZ intake (3,252) and compatibility screening; [SG-COV/v1](../emission-factors/singapore-activity-coverage-v1.md) adds 12 activity-method rows (1 local staged, 7 reference, 4 evidence paths; zero approved), private digest/integrity and series triage. 12,055 staged records across two private packages, including 1,705 missing; separate historical CSV not included. [EMA-REC/v1 and PRAC-SG/v1](../emission-factors/ema-series-reconciliation-v1.md) distinguish historical CDM and current generation-weighted definitions; exact cutover, full gas/consumption basis, market and rights remain unresolved. Nineteen synthetic desk cases (7+6+6), no application test or independent practitioner claim. #96/#98/#91 and #62 remain open; no public raw files or foreign proxy authorization. #151 framework-neutral evidence handoff is a separate unmerged draft and excluded from merged evidence. #94/#95/#96/#98/#99/#100/#101 and #91 still block final #102/#3; 14 gaps and 124 canonical draft specs unchanged.
