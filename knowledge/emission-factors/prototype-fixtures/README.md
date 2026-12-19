# Meridian prototype factor and calculation fixtures v1

2026-12-19 SGT | #96, #62, #97/#98, #101 and UX-08 #116 (handoff only). **Every record is fictional and original to this project; not an emission factor database for real reporting.** No third-party workbook, genuine GWP or source rows, real tenant information or statutory claims. This research pack is independent of the UX implementation branch. Owner directs prototype-only development, no provider enquiries, no paid data or new infrastructure.

The [JSON fixture](meridian-demo-v1.json) materializes the existing [Meridian first cycle](../../validation/meridian-first-cycle-review-v1.md), [PRAC/v1](../../validation/scope-1-2-practitioner-review-pack-v1.md) and [factor selection cases](../selection-cases.md). It provides machine-readable, reusable data for a future prototype screen and independent review. It is not a public data pack of external factors, not an approved method, and not a substitute for the #62 product data contract. Values and mock statuses are explicitly scoped to the demo environment; no use in live inventory, report submission or assurance.

## Fixture contract

- Every rate is an exact decimal string or null. Units and gas basis are separate. Geography is DEMO-SG, not an official Singapore factor claim. Emit units and provenance when rendering, with a persistent synthetic/demo warning.
- The two mock source releases illustrate versioning, not real downloaded file metadata. The second release has a correction for DEMO-GRID only; no global replacement of all other factor rows. Each calculation references exact `id@revision` pairs and the top-level toy policy, boundary, GWP and method IDs. Do not use the highest revision automatically.
- Factor states `DEMO_ELIGIBLE` and `DEMO_QUARANTINED` are mock states, never authorization. Tenant ownership on the negative-case source is deliberately different. A missing factor has null value, not 0.
- Scenario runs are immutable toy snapshots. Before the December invoice, partial. After invoice, complete *toy input*; after correction, distinct run with old run retained. Neither any run nor fallback permits an annual compliance report. Market results depend on fictional qualifying claim and synthetic residual evidence; no real REC or regional residual mix is asserted.
- Track Scope 2 location and market alternatives separately. Never add the two totals. Do not apply GWP to composite factors. Scope 3 array contains all 15 categories with unresolved applicability and null quantities; no full engine or category estimates.
- Demo report is framework-neutral, not a licensed disclosure template. Link [framework rights](../../frameworks/framework-rights-and-reuse-review-v1.md); actual IFRS/GRI coverage and practitioner gates remain open.

## Worked outputs (kg CO2e; toy composite only)

| Run | Scope 1 | Scope 2 location | Scope 2 market | Disposition |
|---|---:|---:|---:|---|
| DEMO-RUN-PARTIAL | 3,740 | 8,100 | 6,190 | 11 months only; mixed coverage, no final report |
| DEMO-RUN-FULL | 3,740 | 9,000 | 7,290 | Combined alternatives 12,740 and 11,030; not one summed total |
| DEMO-RUN-CORRECTION | 3,740 | 8,800 | 7,290 | Location correction −200; new snapshot, prior 9,000 retained |
| DEMO-RUN-REJECTED-CLAIM | — | — | 11,000 | Conditional residual-only alternative; otherwise unresolved |

Fuel: 120+500−90−30 = 500 L, per-gas toy rates and GWP yield 1,040 kg CO2e. Refrigerant: 8+12−2−10−(45−40) = 3 kg, toy GWP 900 -> 2,700 kg CO2e. Scope 1 = 3,740 kg CO2e. Scope 2 = activity × compatible composite rate; no second GWP. All numbers invented and directly derived from the existing fictional scenario.

## Verification and trace

Author performed 88 data/desk assertions in the current research session: unique factor keys, source-release references, decimal/null representation, demo-only states, run-reference integrity, recomputation of every numeric expected run field, negative-case reference integrity, missing and foreign tenant representations, distinct 15 category IDs and null Scope 3 quantities, no real report and production hold. Recomputed 500 L, 3 kg, and 3,740 kg CO2e direct total. These are research fixture consistency checks, not implementation of negative-case gates, independent practitioner sign-off, automated application tests or new canonical acceptance IDs.

| Fixture coverage | Existing canonical mapping |
|---|---|
| Fuel/refrigerant/GWP and activity normalization | GHG-01/05/07/13/14 |
| Partial/full/corrected Scope 2 alternatives and report restrictions | GHG-08–10/14/15/17/19/20, RP-04/13/14 |
| Eight negative selection scenarios | GHG-07/09/13/14/15, DC-14/15 |
| 15 unresolved category screenings | GHG-18, F13, #101; F20 not implemented |

Use only for explicit demo-mode UX-08/09/10 and future synthetic tests. Promotion to production needs existing source rights, method, steward, legal and independent practitioner approvals, #62 dependencies plus UX-13/resumption. No external enquiries, provider account or purchases.
