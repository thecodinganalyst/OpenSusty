# Research roadmap v1 — 2026-12-17
Refs #3 and #93–102. Independent of product implementation, UX and marketing. No new issues or orchestration required. Research evidence is distinct from production approval.

| Existing issue | Next deliverable / extension | Gate |
|---|---|---|
| #94 RES-02 | Correct SGX cohort and verify operative non-listed statutes, effective dates, local standards and exemptions | Legal reviewer; no inference from guidance |
| #95 RES-03 | Boundary decisions and reference-company scenarios | Finance/practitioner #91 |
| #96 RES-04 | Exact open-source artifact rights, factor provenance and steward decision register | Rights before acquisition; no paid services |
| #97 RES-05 / #98 RES-06 | Integrated dependency and worked examples; retain versioned rules | Boundary, rights and method approval |
| #99/#100 RES-07/08 | Cross-framework mapping from canonical activity/metric IDs to partial disclosures; distinguish financial and impact materiality, version and evidence | Framework rights, practitioner review; no complete claim |
| #101 RES-09 | Screening only, all categories; integrate example boundaries | No full Scope 3 engine |
| #102 RES-10 | Consolidate glossary, maturity and version/change register, exact traceability and gap status, links to worked examples | Reconcile #92 and #91; no closure without evidence |
| #84 DOC-01 | User education from reviewed original summaries and synthetic examples | Separate deferred documentation track; independent rights and release review |

## Lightweight conventions
Use stable research and rule IDs, existing templates and existing repository review process. Record source-checked, interpretation-reviewed, rights-approved and production-approved states separately; a merge or issue closure does not advance other states automatically. Change log per source: old/new edition, publication/effective dates, impacted rules/scenarios, reviewer and next action. Check source changes before implementation/release; no additional scheduled automation. Preserve existing historical documents and decisions.

Glossary seed (project definitions): **reporting boundary** = selected set of included operations/sources; **factor revision** = immutable version of a conversion parameter; **activity data** = measured or estimated physical/monetary quantity; **CO2e** = gas quantities expressed on an explicitly chosen common warming basis; **coverage gap** = required data or disclosure not yet supported; **location/market results** = separate electricity accounting views; **source-checked** = source evidence inspected, not approval. Expand in #102 and link to UX wording without changing UX branches.

Use fictional Meridian for consistent examples; [integrated dependency review](validation/res-03-06-dependency-review.md) illustrates boundaries, factor rights and Scope 1/2. Extend existing canonical scenarios only after review; avoid duplicated rules, issue creation and conflicting copies.

## Singapore-first catalogue increment — 2026-12-19

Owner accepted hybrid catalogue direction. [SG-CAT/v1](emission-factors/singapore-first-catalogue-v1.md) specifies exact release leads, minimum activity coverage, rights-separated distribution, missing-year provisional controls and desk cases. #96 prioritizes EMA SES tabular/tidy rights and local Scope 1 coverage; SEFR permission investigation deferred (no enquiries, registration, purchase or extraction); DESNZ 2026 release-specific review and EPA supplementary review. #62 retains existing implementation dependencies, UX-13 hold, and synthetic-only fixtures until source rights and methods approved. #98 controls eligible grid year and market method; #101 remains screening; #91/#102 retain independent approvals and final reconciliation. No duplicate issues or new services.

## Prototype-only factor direction — 2026-12-19

Owner explicitly declines EMA/SBF permission enquiries and prioritizes prototype over production catalogue. Keep all external rights restrictions and independent gates; do not contact providers, register, scrape, buy or download unresolved-rights files. Prior private historical EMA evaluation remains private only. For now use [Meridian original demo fixture](emission-factors/prototype-fixtures/README.md) in research/UX handoff; no new third-party acquisition needed to demonstrate selection, method alternatives, missing data, corrections and Scope 3 screening. #96/#62/#98/#101 remain open for production eligibility; #116 may consume synthetic data under its own independent UX dependency/acceptance track. No real report, no full Scope 3 calculation or commercialisation claim. This does not alter release gates or reopen production development.

## Authorized open dataset evaluation — 2026-12-19

Owner authorized acquisition of freely reusable datasets for private evaluation. [Intake v1](emission-factors/open-factor-evaluation-intake-v1.md) records actual EMA SES 2026 and DESNZ 2026 files and offline import verification. This supersedes the earlier no-new-acquisition direction only for this bounded evaluation; public prototype remains synthetic-only. No production importer, provider enquiries or paid services. #96/#62/#98/#101/#91/#102 remain open; carry evidence into #128 without declaring eligibility.

## Supplementary source and mapping increment — 2026-12-19

[EF-MAP/v1](emission-factors/supplementary-source-mapping-v1.md) documents private NZ 2026.2 intake (3,252 rows), AU/US candidate lead boundaries, activity-to-source compatibility and seven synthetic cases. Follow with row-level mapping and practitioner/steward review, no automatic foreign fallback or production importer. Preserve #96/#62/#98/#101/#91/#102 and public synthetic-only prototype.

## Singapore activity coverage priority — 2026-12-19

Owner confirmed Singapore-first; pause broad country acquisitions. [SG-COV/v1](emission-factors/singapore-activity-coverage-v1.md) records 12 prioritized Scope 1/2 activity-method rows (1 local staged, 7 reference, 4 evidence pathways, none approved), six synthetic cases and Scope 3 screening gaps. #96: private exact EMA series mapping and narrow combustion/refrigerant row triage recorded; next reconcile historical series definitions and obtain method/rights decisions; #97/#98/#91 practitioner review, #102/#128 evidence reconciliation. Foreign libraries only for actual geography or explicitly accepted proxy. No new issues, provider enquiries, paid services, public data or production change. Preserve UX-13/owner resumption and existing gates.

## EMA series reconciliation — 2026-12-20

[EMA-REC/v1](emission-factors/ema-series-reconciliation-v1.md) establishes documented legacy CDM versus current generation-weighted methodology distinction; no confirmed cutover or complete year-by-year revision explanation. Six desk cases and PRAC-SG/v1 review supplement; #96/#98 retain rights/method/period gates, #91 review open. Resolve through eligible existing evidence, no provider contact or expansion; public prototype synthetic only.
