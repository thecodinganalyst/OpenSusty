# Scope 1 and 2 — practitioner review pack v1

2026-12-18 SGT | #91, #95–98, #65–66, GAP-03/04/08. Original fictional examples for independent review, not approved rules or executable product tests. Use [Scope 1](../methodologies/scope-1-research.md), [Scope 2](../methodologies/scope-2-research.md), [integrated handoff](res-03-06-dependency-review.md) and [rights worksheet](../emission-factors/source-rights-review-v1.md). Source pointers from the existing records: [Corporate Standard 2004](https://ghgprotocol.org/corporate-standard), ch.3–6,9; [Scope 2 Guidance 2015](https://ghgprotocol.org/scope-2-guidance), ch.5–7/App A. The latter publisher describes consultation ending 2026-01-31; no proposed method promoted. Confirm issued edition and local applicability independently. No protected text/tables copied.

## Review instructions

Reviewer independently computes each numeric result using the fictional inputs below, returns evidence, corrections and date, records acceptance/rejection by case and version, and identifies unsupported scope. All example factors and GWP values are invented, deliberately simplified, not representative estimates. Assume matching units, coverage, applicable period and rights only where expressly stated for toy calculations; missing evidence in real life blocks complete inventory. Do not adopt example values in production. Review outcome fields: reviewer name/role; date; method/profile version; case ID; independently computed output; agree/disagree/needs evidence; reason and source; revised case/version if changed; separate sign-off for method, factor, boundary, real-data and legal gates. Blank fields = not reviewed.

## Review cases (PRAC/v1; desk recomputation)

| Case / rule / trace | Fictional inputs and calculation | Expected and review question |
|---|---|---|
| PRAC-01 S1-R02/03; GHG-01/07/13 | Fuel inventory 120 L + 500 L arrivals − 90 L closing − 30 L transferred = 500 L combusted. Hypothetical separate gas rates 2 kg CO2/L, 0.001 kg CH4/L, 0.0002 kg N2O/L. Toy GWP CH4=30, N2O=250. Masses 1000, 0.5, 0.1 kg; 1000+15+25=1040 kg = 1.04 t CO2e. | Check inventory period, transfers and matched gas coverage. No extra WTT factor; unknown stock -> unresolved. |
| PRAC-02 S1-R01/08; GHG-02/03/04/16 | PRAC-01 operation, approved equity interest 60%: 1.04×0.6=0.624 t; sole operational control 1.04 t; if unknown control no approved total. | Which consolidation method and authority evidence? Reject already allocated input and never count both alternatives. |
| PRAC-03 S1-R06; GHG-05/14 | Refrigerant bulk opening 8 kg + acquired 12 − disbursed 2 − closing 10; equipment design charge rises from 40 to 45 kg. Balance 3 kg; toy GWP 900 gives 2700 kg=2.7 t. | Review recovery, retrofit, equipment and inventory evidence. Recharge alone is not leakage. Negative balance investigate. |
| PRAC-04 S1-R03/04/07; GHG-06/07/14/16 | 80 kg fossil CO2 + 50 kg biogenic CO2 + 0.2 kg CH4 × 30 + 0.04 kg N2O × 250. Scoped 96 kg=0.096 t; 50 kg biogenic CO2 separate. An unmodelled process source exists. | Check separation and coverage; scoped subtotal not complete inventory. Never reapply GWP to composite factor. |
| PRAC-05 S2-R01/02/07; GHG-08/13/19 | 18 MWh purchased and consumed = 18,000 kWh; toy compatible grid factor 0.45 kg CO2e/kWh => 8.1 t LB. Separately exported 3 MWh does not subtract from import consumption. | Check physical boundary, factor generation/consumption, time and gas basis, meter evidence and own generation. |
| PRAC-06 S2-R03/04; GHG-09/10 | PRAC-05, hypothetical qualifying retired attribute for 7 MWh at 0.02 kg CO2e/kWh; approved residual 11 MWh at 0.55. (7000×0.02+11000×0.55)/1000=6.19 t MB. | Verify market, vintage, retirement, beneficiary and exclusive allocation; apply only qualified quantity. Duplicate or invalid instrument -> PRAC-07. |
| PRAC-07 S2-R03/04; GHG-09/10/14 | If entire claim invalid, documented appropriate residual at 0.55 for all 18 MWh gives 9.9 t MB. If no residual and approved fallback grid 0.45 -> 8.1 t MB; if neither, unresolved. | Fallback hierarchy and evidence, no claim treated as zero; unknown market status unresolved, no invented residual. |
| PRAC-08 S2-R06/07; GHG-13/14 | Purchased heat 240 GJ with independently compatible toy factor 15 kg CO2e/GJ gives 3.6 t. Missing delivered-energy factor or required meter -> unresolved. | Review allocation/gas/thermal boundary and market relevance; do not substitute electric grid rate. |
| PRAC-09 S1-R08/S2-R07; GHG-15/17/19/20 | Assume PRAC-01 + PRAC-03 are the only direct sources, full control, independent evidence; 3.74 t S1; electricity-only PRAC-05 LB 8.1 and PRAC-06 MB 6.19. Combined alternatives 11.84 t or 9.93 t. | Never add alternative methods or subtract offsets; no PRAC-04/08 in this separate fictional scenario. Revised factors create new version; old snapshot stays fixed subject to lawful retention. |

## Decisions to record before approval

| Gate | Reviewer decision needed | Evidence / downstream |
|---|---|---|
| P-01 boundary | Economic interest/control, joint control, leased assets, base-year materiality and period splitting | finance + practitioner, source ownership, allocation revision; #95/#59 |
| P-02 direct | Combustion input, density/heat basis, separate gas coverage, mobile gas and refrigerant method, process exclusion | method and independent real activity/factor witness; #97/#65 |
| P-03 factor | Rights first, approved dataset rows, locale/time/gas basis and GWP, valid units, data quality | steward/rights and practitioner; #96/#62 |
| P-04 indirect | Local market profile, instrument qualification/retirement and fallback, own/direct-line and thermal coverage | actual market and supplier/certificate evidence; #98/#66 |
| P-05 publication | Completeness, estimation disclosure, comparability and reproducible revision; separate statutory/voluntary applicability | #94/#99/#100 and reporting profile reviewer |

Desk arithmetic independently recomputed by author; not independent practitioner validation. Real data and approval remain pending. #91 remains open; no claim of production readiness, no new canonical IDs; map to [GHG acceptance](../../playbook/examples/ghg-acceptance.md). 
