# EMA historical/current series reconciliation — EMA-REC/v1

2026-12-20 SGT | #96, #98, #91, #102, #62; GAP-04/08; extends [SG-COV-E01](singapore-activity-coverage-v1.md), [SG-CAT/v1](singapore-first-catalogue-v1.md), [Scope 2 research](../methodologies/scope-2-research.md). Author source check and candidate decision; no licensed data distribution, practitioner approval or production selection.

## Primary evidence (checked 2026-12-20)

| ID | Publisher / exact source | Evidence and limit |
|---|---|---|
| EMA-REC-S01 | EMA [historical dataset](https://data.gov.sg/datasets/d_3de362b580b2dd2fd50cc1006d4edd4f/view), 2005–2020, updated 2024-06-06; column legend and description | Legacy operating margin is a system-wide CO2 rate, distinct from newer-unit build margin; both kg CO2/kWh. Methane field separately kg CH4/kWh. Catalogue description alone does not establish equivalence with current series. Exact CSV digest in SG-COV-E01 and #128; owner-authorized private evaluation only. |
| EMA-REC-S02 | NEA [December 2020 emission factor note](https://www.nea.gov.sg/docs/default-source/envision/clean-development-mechanism/information-on-emission-factors-dec2020.pdf), pp1–2 | Attributes historical OM/BM figures to EMA and identifies UNFCCC CDM electricity-system methodological tool. Evidence of a historical approach, not proof that each CSV vintage is an identical calculation, or that a CDM project factor is eligible for all corporate reports. Reference only. |
| EMA-REC-S03 | EMA [SES 2026 chapter 2](https://www.ema.gov.sg/resources/singapore-energy-statistics/chapter2), emissions factor notes; [technical notes](https://www.ema.gov.sg/resources/singapore-energy-statistics/technical-notes-glossary), GEF/BM/MEF glossary and compilation framework | Current GEF represents weighted CO2 per net generation across grid-connected units; coverage includes main producers and embedded generation such as cogeneration and solar. BM reflects recent plants, MEF is separately expressed upstream methane and related to BM plant set. Technical notes identify IPCC approach for emission-factor compilation. No exact cutover/backcasting or year-by-year change log found in these checked sources. Imported power, losses and all-gas coverage not established by these descriptions. |
| EMA-REC-S04 | GHG Protocol [2015 Scope 2 Guidance](https://ghgprotocol.org/scope-2-guidance); [10 Nov 2026 workshop outcomes](https://ghgprotocol.org/sites/default/files/2026-11/Scope2-Workshop-Outcomes-Overview-2026.11.10.pdf), pp1–2 | Revision process remains interim; combined draft consultation planned Q2 2027, subject to change. No new issued Scope 2 requirement established here. Existing S2-R01–08 remain candidate rules pending profile/practitioner review. |

## Reconciliation outcome

Historical OM and current GEF have compatible dimensional units and broadly system-wide intent, but different documented methodology evidence and unresolved boundaries. SG-COV-E01's private read-only comparison found exact/rounding-adjusted matches in only 2 of 16 OM/GEF years; 14 remain different. BM 16 differences after rounding; MEF all 16 align after rounding. These are diagnostic counts, not confirmed revisions or proof of scientific equivalence. Historical note and current glossary do not explain every change. Do not infer exact cutover, cause, new gas coverage, or retroactive applicability; do not acquire more files or contact providers to resolve for prototype. Preserve provenance, rights status and prior calculations independently. Current EMA SES 2026 observation ceiling 2025; use exact release only when rights, source method, geography and reporting-period policy independently accepted.

## Candidate controls EMA-REC-R01–03/v1

- R01: Identify each factor by publisher/artifact digest, series key, original cell/record, observation interval, unit, gas, geography and method/boundary fingerprint. Use different series keys for legacy OM, current GEF, BM and MEF, even when numeric equality occurs. Do not aggregate overlapping versions or assert supersession without evidence.
- R02: For a new Singapore location-based result, rank the applicable accepted representative grid-average series under S2-R02/SG-CAT-R02. Current GEF is a preferred candidate, not approved. Historical OM is a separate historical candidate only; require explicit documented applicability and approval. BM and MEF fail grid-average filter. No 2026 observation -> unresolved unless exact reporting profile authorizes separately reviewed provisional proxy; label basis and reconciliation task. Never treat CO2-only as all-gas CO2e or substitute grid factor for residual mix.
- R03: A prior approved snapshot remains immutable. A later factor/version or definition change creates a separate calculation candidate; compare on identical activity and boundary, quantify delta, document why comparability is known or not, route restatement decision to reporting reviewer. If method comparability unknown do not label delta performance improvement. Store status, old/new source lineage and approval separately. Preserve actual historical reports subject to lawful retention.

## Synthetic validation cases — EMA-REC-T01–06

All values invented, no source table reproduction. Author desk checks only.

| Case / existing trace | Inputs | Expected |
|---|---|---|
| T01 GHG-08/13 | 12 MWh, toy compatible current GEF 0.4 kg CO2/kWh, toy BM 0.3 | 4.8 t CO2 from GEF; reject BM for location grid. Complete all-gas inventory not established. |
| T02 GHG-13/15 | Legacy and current series both 0.4 for same year | Equal hypothetical result does not establish compatible method or supersession. Preserve separate identities. |
| T03 GHG-14/15 | 2026 activity 12 MWh, latest observation 2025; no approved proxy | Unresolved, not zero. If separately approved proxy 0.4, 4.8 t CO2 provisional with 2025 year, review obligation. |
| T04 GHG-15/17 | Prior frozen 12 MWh × 0.42 kg CO2/kWh; compatible new candidate 0.40 | Old 5.04 t, new 4.8 t, delta −0.24 t (−4.7619%); no automatic restatement or claimed reduction. If comparability unknown, qualify delta. |
| T05 GHG-09/13 | No qualifying market factor or residual mix, grid CO2 candidate only | Do not label residual mix; market proxy only if hierarchy/profile and gas coverage reviewed, otherwise unresolved. |
| T06 GHG-07/18 | 12 MWh × mock upstream 0.002 kg CH4/kWh | 24 kg CH4, separate upstream candidate; no addition to Scope 2, no CO2e without approved GWP. |

Arithmetic checked: 12000×.4/1000=4.8, 12000×.42/1000=5.04, 4.8−5.04=−.24, −.24/5.04×100=−4.7619%, 12000×.002=24.

## Practitioner/steward decision supplement — PRAC-SG/v1

Extends [PRAC/v1](../validation/scope-1-2-practitioner-review-pack-v1.md); review all applicable rows independently and return name/role, date, exact source/profile/rule version, evidence, outcome (accept/reject/needs evidence/not applicable with rationale), correction and approver. No reviewer prefilled; no approval implied.

| Gate | Reviewer input and evidence needed | If unresolved |
|---|---|---|
| P-01 | Control/perimeter and activity coverage for SG-COV-01–12; check missing process or non-refrigerant sources | No complete totals |
| P-02 | Fuel grade, technology, net/gross heating basis; separate gas mass vs CO2e; refrigerant loss/identity/blend, approved GWP edition; independently reproduce PRAC-01–04 and SG-COV-T01–04 | Reject unmatched factor or method; gaps explicit |
| P-03 | Exact artifacts/fields, rights scope (private, hosted, export, distribution), methodological fingerprint/region/period, diagnostic discrepancy and any proxy decision | No promotion of quarantined records; owner declined contact, preserve hold |
| P-04 | Independently reproduce EMA-REC-T01–06 and PRAC-05–08; assess annual grid vs import/consumption, market status, qualifying evidence, residual/fallback, thermal denominator and allocation | CO2-limited candidate only if permitted; market/thermal incomplete where evidence missing |
| P-05 | Reproduce PRAC-09; confirm comparability, framework profile dates, coverage and generic metric export rights | No final assurance/compliance or automated framework support |

Existing canonical GHG IDs/counts unchanged; no implementation or UX changes. #96/#98 remain evidence-bound; #91 practitioner, #102 reconciliation and #62 production remain open. No cost, provider enquiries, or new country files.
