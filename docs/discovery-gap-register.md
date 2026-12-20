# Discovery gap register
Validation gaps remain open unless individually resolved with evidence. Baseline acceptance updated 2026-12-15. Suggested owners are roles, not assigned individuals.

| ID | Gap | Owner | Gate / mitigation |
|---|---|---|---|
| GAP-01 | Singapore primary rules, exemptions, listing edge cases and effective dates | Legal/sustainability | Before production applicability; unresolved/manual review |
| GAP-02 | GRI/ISSB edition-specific clauses, transitions and mapping | Sustainability | Before framework claims; partial appendix only |
| GAP-03 | GHG Protocol methodology clauses and current guidance | GHG practitioner | Before production calculations |
| GAP-04 | Dataset release, license, redistribution and factor quality | Data steward | Before import/publish |
| GAP-05 | Practitioner and non-expert walkthrough | Product/sustainability | Before MVP release |
| GAP-06 | Full impact/financial materiality methodology | Sustainability | P2; screening only |
| GAP-07 | Scope 3 category-specific methods | GHG practitioner | P2; screening only |
| GAP-08 | Process emissions, purchased heat/steam/cooling, market-method edge cases | GHG practitioner | Confirm MVP coverage; visible unsupported gaps |
| GAP-09 | Tenant model, roles, evidence retention, residency, threat model | Architecture/security | Before foundation implementation |
| GAP-10 | Approval segregation exceptions and correction significance | Governance | Before workflow release |
| GAP-11 | Reporting template accessibility, confidentiality, rounding | Product/security | Before export release |
| GAP-12 | Target market, industry, company size and success measures | Product | Validate with users before release |
| GAP-13 | Automated scenario coverage and exact traceability | Engineering | Before release; expand during design |
| GAP-14 | Infrastructure, technology, operating cost and deployment | Architecture | ADR before implementation |

Track status, evidence, decision, owner, due gate and affected features; close only with reviewed evidence. No blanket compliance claim. Initial definition baselines #1, #2, #4 and #5 accepted by product owner on 2026-12-15; external validation is not complete. Issue #3 remains open for MVP standards verification.

## Follow-up ownership and traceability

| Gaps | Tracking issues |
|---|---|
| GAP-01–03 | #3; implementation #57, #60, #65, #66; practitioner review #91 |
| GAP-04 | #62 |
| GAP-05 | #90 (non-expert), #91 (practitioner) |
| GAP-06–07 | #58, #61 for screening; full methodologies deferred |
| GAP-08 | #65, #66, #91 |
| GAP-09 | #53–55, #64; verify remaining security and retention decisions |
| GAP-10 | #67, #71, #91 |
| GAP-11 | #70 |
| GAP-12 | #90 |
| GAP-13 | Applicable feature implementation issues; retain release gate |
| GAP-14 | #76 and architecture ADRs; verify evidence before closure |

These mappings do not resolve any gap or waive existing gates. Deferred full methodologies require separate tracking before implementation.

## Evidence snapshot (2026-12-18)

All 14 gaps remain open. Product-owner acceptance of the definition baseline is not practitioner validation, executed testing or production authorization. The following evidence narrows the outstanding work; links to in-progress PRs are explicitly not merged evidence. PRs #104 and #123 merged during this review; RES-02 and RES-07 remain open.

| Gap | Evidence / tracking | Outstanding decision and closure evidence |
|---|---|---|
| GAP-01 | RES-02 (#94), [PR #104](https://github.com/thecodinganalyst/OpenSusty/pull/104) (merged, bounded research-only handoff at snapshot) | Legal/sustainability reviewer validates operative provisions, commencement, exemptions, boundary cases and local standards before final applicability; manual review where evidence is missing. |
| GAP-02 | RES-07 (#99), [IFRS S1/S2 research](../knowledge/frameworks/ifrs-s1-s2/partial-disclosure-research.md) (PR #123 merged; bounded research only); [GRI partial disclosure research](../knowledge/frameworks/gri/partial-disclosure-research.md) (#100; PR #124 merged) | Edition/transition, mapping completeness, unsupported disclosures and written rights decision; practitioner review before any framework claim. |
| GAP-03 | [Boundary research](../knowledge/frameworks/ghg-protocol/boundary-research.md), [Scope 1](../knowledge/methodologies/scope-1-research.md), [Scope 2](../knowledge/methodologies/scope-2-research.md), [RES-03–06 reconciliation](../knowledge/validation/res-03-06-dependency-review.md) (PR #129 merged) | Practitioner verifies methods and assumptions; candidate rules and synthetic arithmetic are not approved methodologies. #97 is completed as a research issue only; #95/#98 remain open. |
| GAP-04 | [Factor source decisions](../knowledge/emission-factors/mvp-source-decision-register.md) (#96; PR #129 merged) | Data steward verifies actual release artifact, usage/redistribution rights, quality, version, conversions and approval; no automatic import. |
| GAP-05 | #90 and #91 | Recorded non-expert and independent practitioner walkthroughs, findings, owners and disposition. |
| GAP-06 | [Materiality screening](../playbook/03-materiality-assessment/materiality-screening.md) | Full impact and financial materiality methods remain deferred; validate screening only. |
| GAP-07 | [Scope 3 screening](../knowledge/methodologies/scope-3-screening-research.md) (#101; PR #125 merged) | Validate category relevance and boundaries; full quantitative methods remain deferred. |
| GAP-08 | [Scope 2 research](../knowledge/methodologies/scope-2-research.md) and [dependency reconciliation](../knowledge/validation/res-03-06-dependency-review.md) | Confirm process emissions, thermal energy and contractual instrument edge cases; unsupported methods visible and blocked. |
| GAP-09–12 | Tracking issues above | Evidence-specific security/architecture, governance, export and product decisions remain required; not resolved by research. |
| GAP-13 | [Requirements traceability](requirements-traceability.md), RES-10 #102 / [PR #128](https://github.com/thecodinganalyst/OpenSusty/pull/128) (interim draft) | Preserve canonical 86 business + 38 IAM scenario specifications (124 total); supplemental research cases are not canonical specifications or executed tests. Reconcile the final research mappings and executable coverage separately. |
| GAP-14 | Architecture ADRs / #76 | Verify current deployment, reliability and operating cost evidence within the approved budget before closure. |

Reassess these statuses when the linked research increments merge. Record the actual reviewer, dated evidence, decision, affected version and acceptance test before closing a gap. No blanket compliance claim, automatic issue closure or change to any release gate.

## Additional research evidence (2026-12-18)

| Gap | Bounded evidence | Remaining gate (unchanged) |
|---|---|---|
| GAP-02/06 | [Framework rights and reuse review](../knowledge/frameworks/framework-rights-and-reuse-review-v1.md) (PR #132); generic reuse only | Legal/rights, edition-specific mapping and materiality/coverage review |
| GAP-03/05/08 | [Scope 1/2 practitioner review pack](../knowledge/validation/scope-1-2-practitioner-review-pack-v1.md) (PR #132); fictional calculations and reviewer worksheet | Actual independent practitioner and representative-data validation; non-expert review remains independent |
| GAP-04 | [Artifact rights worksheet](../knowledge/emission-factors/source-rights-review-v1.md) (PR #132); candidate rights decisions by intended use | Owner/rights reviewer, exact permitted artifacts, row quality, method and steward approval |
| GAP-13 | [Interim reconciliation](../knowledge/validation/interim-research-reconciliation.md) (PR #128, provisional) | Complete #102 after dependency approvals; executable coverage remains independently gated |

All 14 gaps remain open. No production approval or scope expansion.

## Follow-up acquisition and first-cycle evidence (2026-12-18)

- GAP-04: [Singapore Scope 1 shortlist](../knowledge/emission-factors/singapore-scope-1-source-shortlist-v1.md) and [acquisition/versioning design](../knowledge/emission-factors/factor-acquisition-and-versioning-v1.md) (PR #134) identify eight leads, exact candidate versions and a no-new-service manual acquisition design. No approved Singapore factor set, dataset download or steward decision; keep gate open.
- GAP-01–08/13: [Meridian review](../knowledge/validation/meridian-first-cycle-review-v1.md) (PR #134) supplies a fictional full-cycle desk walkthrough and independent-review checklist, including 15-category screening, correction and legal/rights blockers. No practitioner review or release approval. All 14 gaps remain open.

## Actual historical acquisition (2026-12-18)

- GAP-04: [EMA private evaluation record v1](../knowledge/emission-factors/ema-historical-evaluation-decision-v1.md) updates previous no-download evidence for one historical Scope 2 candidate only. Owner authorized private acquisition; exact CSV digest, 16 unique years and four columns validated. No public dataset, current-year factor, approved rows, import, method or steward approval. GAP-04 and all 14 gaps remain open.

## Singapore-first factor catalogue research (2026-12-19)

GAP-04: [SG-CAT/v1](../knowledge/emission-factors/singapore-first-catalogue-v1.md) (merged PR #136) documents exact EMA SES 2026 and DESNZ 2026 artifact pointers, local activity coverage and distribution/rights controls. Owner accepted research direction only; current file rights, independent row review, method and steward approval remain pending. No gap closed.

## Prototype-only clarification (2026-12-19)

[Meridian demo fixtures](../knowledge/emission-factors/prototype-fixtures/README.md) (#138) demonstrate catalogue selection, toy calculation snapshots, correction and Scope 3 screening. Owner declined provider enquiries; real-data licensing/validation deferred. GAP-04/07/08 remain open and no production gates waived.

## Private open-factor intake evidence (2026-12-19)

GAP-04: [RES-04 intake v1](../knowledge/emission-factors/open-factor-evaluation-intake-v1.md) ([PR #140](https://github.com/thecodinganalyst/OpenSusty/pull/140), merged) supersedes the earlier no-new-acquisition posture for specifically authorized private evaluation. EMA SES 2026 and DESNZ 2026 originals verified, 8,803 offline staged records (1,705 missing), no selectable factors or runtime database import. Source-specific row rights, quality, geographic/period applicability, GWP and practitioner decisions remain gates. All 14 gaps remain open; public prototype remains synthetic-only.

## Singapore activity and EMA reconciliation (2026-12-20)

GAP-03/04/08: [SG-COV/v1](../knowledge/emission-factors/singapore-activity-coverage-v1.md), [EF-MAP/v1](../knowledge/emission-factors/supplementary-source-mapping-v1.md), [EMA-REC/v1 and PRAC-SG/v1](../knowledge/emission-factors/ema-series-reconciliation-v1.md) (merged #143) — 12 priority activity-method rows, 1 local staged/7 reference/4 evidence, zero approved, 12,055 staged records across private packages, historical series-definition difference documented but exact cutover/revision causes unresolved. Actual independent practitioner, rights and steward decisions required. Keep all 14 gaps open; no production or public dataset.
