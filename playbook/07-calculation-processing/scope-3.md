# PB-07-S3 — Value-chain emissions
Draft v0.2; screening in initial MVP (F13); full category computation deferred (F20). References: [Corporate Value Chain Standard](https://ghgprotocol.org/corporate-value-chain-scope-3-standard), [Calculation Guidance](https://ghgprotocol.org/scope-3-calculation-guidance-2).

## Category screening
| Category | Activity |
|---|---|
| 1 | Purchased goods and services |
| 2 | Capital goods |
| 3 | Fuel- and energy-related activities not in Scope 1/2 |
| 4 | Upstream transportation and distribution |
| 5 | Waste generated in operations |
| 6 | Business travel |
| 7 | Employee commuting |
| 8 | Upstream leased assets |
| 9 | Downstream transportation and distribution |
| 10 | Processing of sold products |
| 11 | Use of sold products |
| 12 | End-of-life treatment of sold products |
| 13 | Downstream leased assets |
| 14 | Franchises |
| 15 | Investments |

Screen all categories; document applicability, minimum boundary, relevance, exclusions, data gaps and reviewer. Do not mark unmeasured categories zero. Avoid duplicate counting across categories within the reporting company's inventory; overlap across different companies' inventories can be legitimate.

See [RES-09 screening research](../../knowledge/methodologies/scope-3-screening-research.md) for source dates, all 15 category prompts and 12 synthetic screening scenarios. Category applicability, relevance, exclusions and review are separate; missing/unknown does not imply not applicable or zero. #91 practitioner and GAP-07 remain gates.

## Future calculation methods (not implemented in MVP)
Select category-specific methods: supplier-specific, hybrid, physical activity/average data, spend-based or other prescribed methods. Assess coverage, representativeness, uncertainty and allocation. Spend factors require currency, price year and conversion basis. Supplier data needs boundary and methodology checks. Use sold-product lifetime assumptions where relevant; do not force a single formula on every category.

## Deferred calculation examples (synthetic, not part of screening acceptance)
Category 4 freight: 2 tonnes × 100 km × 0.1 kgCO2e/tonne-km = 20 kgCO2e.
Category 1 spend: SGD 1,000 × 0.2 kgCO2e/SGD (matching price year) = 200 kgCO2e.

## Exit
Screened category register, evidence, unresolved questions, reviewer status and data-collection actions; no calculated total or full inventory claim. Method selection, calculation and validation remain a separate workstream.
