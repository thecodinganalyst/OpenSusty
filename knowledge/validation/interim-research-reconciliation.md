# RES-10 — Interim research reconciliation and decision register

2026-12-17 SGT | #102 / parent #3. **Interim**, pending dependency merges and independent verification. No definition-of-done or gap closure asserted. This is an original project traceability record, not a substitute for official standards, the canonical [requirements traceability](../../docs/requirements-traceability.md) or [discovery gap register](../../docs/discovery-gap-register.md). Shared gap register is being edited separately in PR #92. Final RES-10 must reconcile it once dependencies and reviewer decisions are available.

## Deliverable evidence index

| Research | Research source/PR | Feature / scenario family | Remaining evidence |
|---|---|---|---|
| RES-01 #93 | #103, [knowledge conventions](../README.md) and [template](../templates/research-record.md) | All | Foundation merged; no runtime approval. |
| RES-02 #94 | [PR #104](https://github.com/thecodinganalyst/OpenSusty/pull/104) (draft) | F03 / PB-02 / #57 / ON-01–14 | SGX/ACRA primary sources recorded; operative non-listed rule, commencement, local standards and legal judgement pending. |
| RES-03 #95 | #105, [boundary research](../frameworks/ghg-protocol/boundary-research.md) | F05/PB-04/#59; GHG-02–04/17 and related | 22 synthetic cases; approval of consolidation, joint-control/lease and base-year criteria outstanding. |
| RES-04 #96 | #106, [factor sources](../emission-factors/source-evaluation.md), [factor controls](../methodologies/emission-factor-management.md), [cases](../emission-factors/selection-cases.md) | F10/PB-07/#62; GHG-07/13–15 and related | 8 sources, 14 desk cases; field-level rights and eligibility, checksums, GWP, factor QA and steward decision pending. SEFR restricted. |
| RES-05 #97 | #107, [Scope 1](../methodologies/scope-1-research.md) | F11/PB-07/#65; GHG-01–07/13–17/20 | 12 synthetic cases; licensed/valid factor and method coverage, practitioner and real-data review. |
| RES-06 #98 | #108, [Scope 2](../methodologies/scope-2-research.md) | F12/PB-07/#66; GHG-08–10/13–17/19 | 13 synthetic cases; market, certificate, residual-mix, thermal and current-method approval outstanding. |
| RES-07 #99 | [PR #123](https://github.com/thecodinganalyst/OpenSusty/pull/123) (provisional IFRS) | F04/F06/F16 / PB-03/05/09 / #58 #60 #69; MAT/DC/RP | 7 synthetic cases; #94, exact clause review, rights/coverage and practitioner. |
| RES-08 #100 | #124 merged, [GRI research](../frameworks/gri/partial-disclosure-research.md) | F04/F06/F16 / PB-03/05/09 / #58 #60 #69; MAT/DC/RP | 8 synthetic cases; publication-date/sector edition, rights, full materiality and practitioner. |
| RES-09 #101 | #125, [Scope 3 screening](../methodologies/scope-3-screening-research.md) | F13/PB-07/#61; GHG-18/RP-04 and related | 15 category prompts and 12 scenarios; no computation. Boundary, reviewer and full category methods deferred. |
| RES-10 #102 | This provisional review | All impacted features / #3 #91 #92 | Final cross-check all source editions/URLs/rights, precise clause map, decisions, canonical coverage and gaps after dependency evidence. |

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

Manual repository check on 2026-12-17 from main: ON=14, GHG=20, DC=26, RP=20, MAT=6 (86 canonical business specs) and separate IAM=38 (124 draft specs total). Counts derived from distinct IDs in source files; documentation tests are not executed test suites. Supplementary research cases use their own IDs and map onto canonical scenarios; they do not expand canonical totals. Example sources: [onboarding](../../playbook/examples/onboarding-acceptance.md), [GHG](../../playbook/examples/ghg-acceptance.md), [data](../../playbook/examples/data-collection-acceptance.md), [reporting](../../playbook/examples/reporting-acceptance.md), [materiality](../../playbook/03-materiality-assessment/materiality-screening.md), [IAM](../../docs/iam/acceptance.md).

Before #102 can be completed: (1) merge qualified RES-02/07 research and reconcile final artifact links; (2) verify all source editions and exact clauses, review rights/limits and decisions and reconcile actual statuses; (3) add approved requirement-level mapping and acceptance coverage with no duplicate IDs, preserve unresolved gaps in canonical register in coordination with #92; (4) obtain #91 independent review and resolve material legal/licensing/methodology decisions, distinguish deferrals and exceptions; (5) verify latest checks and relevant links, then reassess parent #3 acceptance. No inference that all gates must close for publication of a provisional source research record. All applicable production, practitioner and licensing gates survive any research merge.
