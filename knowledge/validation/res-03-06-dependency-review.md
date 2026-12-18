# RES-03–06 dependency reconciliation v1
Reviewed 2026-12-17 SGT. Refs #95 #96 #97 #98 #102 #91; F05/F10/F11/F12. This is a research-only supplement to the merged documents, not practitioner approval, rights approval or executable testing. The existing canonical acceptance IDs are unchanged.

## Primary evidence and candidate controls
| Control/version | Primary evidence and applicable edition | Candidate decision / unresolved guard | Traceability |
|---|---|---|---|
| BR-BND-002/v1 clarification | [Corporate Standard 2004](https://ghgprotocol.org/sites/default/files/standards/ghg-protocol-revised.pdf), ch.3 printed pp.17–18: joint financial control and operational authority | For explicitly joint financial control use economic share under the financial-control approach; for operational control use evidence of actual authority, not shareholding or capital-investment veto. Never multiply already allocated activity by share again. Finance/practitioner must confirm effective interest/control and interval. | BND-F01/02; GHG-02/03/04; #59 |
| BR-BND-004/v1 clarification | Same standard ch.5 pp.35–39: structural changes and organic changes | Preserve original base-year snapshot. For qualifying material structural changes, create a comparable revision only under approved significance and data policy; do not restate for genuine production growth. Draft future standards do not override issued edition. | BND-F06/07/11; GHG-17; #59 |
| BR-EF-003/v1 clarification | [EMA historical dataset metadata](https://data.gov.sg/datasets/d_3de362b580b2dd2fd50cc1006d4edd4f/view) and [Singapore Open Data Licence v1.0](https://data.gov.sg/open-data-licence); [EMA dataset terms](https://www.ema.gov.sg/terms-of-use) | Historical operating-margin, build-margin and upstream methane are different quantities; do not promote any to current all-gas purchased electricity. Exact year, method, gas basis, licence scope and release artifact must match. | EF-F01/07; GHG-13/15; #62 |
| S1-R01/v1 + S1-R08/v1 | Corporate Standard ch.3–4, [Scope 1 research](../methodologies/scope-1-research.md) | Pass a confirmed boundary revision and physical gross activity to calculation. Persist the allocation applied exactly once, factor revision, evidence, period and GWP policy. Unresolved allocation or incompatible factor blocks finalization. | GHG-01–07/13/15/17; #65 |
| S2-R01/v1 + S2-R03/v1 + S2-R04/v1 | [Scope 2 Guidance 2015](https://ghgprotocol.org/sites/default/files/standards/Scope%202%20Guidance_Final_Sept26.pdf), ch.6 and Table 7.1 | Determine dual reporting at corporate perimeter and validate individual contractual claims; invalid claim can only use the approved fallback for applicable quantity. Unknown market status or missing factor remains unresolved. No double claim or adding alternative totals. | GHG-08–10/13/19; #66 |

Source access checked 2026-12-17; edition and actual reporting-period applicability remain separate. GHG Protocol terms and publisher permissions apply; no tables or numeric factors reproduced. Retain prior versions rather than replacing published results.

## Explicit handoff contract (candidate BR-DEP-001/v1)
Inputs per physical event: stable event ID, source and operation ID, date range, evidence revision, approved inventory boundary/version, physical quantity and unit, approved method and factor policy revisions, factor source release/row, rights decision and gas/GWP basis. Scope 2 additionally requires market classification and claim allocation (if applicable).
1. Require resolved source classification, effective interval and exactly one allocation decision. Split only on supported dated activity evidence; unresolved intervals block a complete inventory.
2. Match activity and method to compatible, reviewed factor revisions with allowed intended use. Missing or denied permission, incompatible gas basis, period or unit yields a blocker, not zero. Preserve separate calculation and coverage status.
3. Compute physical gross mass, apply the approved allocation once, aggregate each scope/method separately. Record duplicate detection, provenance, reviewer and completeness limits. Never subtract offsets from gross.
4. Changed boundary, factor or policy yields a new revision and review; old approved snapshot remains immutable. No production authorization from this contract.

## Meridian integrated worked cases (synthetic)
Meridian is fictional. These inputs and factors are invented; assumptions intentionally isolate controls, not real-world estimates or statutory determinations.
| Case | Given | Expected desk outcome | Canonical IDs |
|---|---|---|---|
| DEP-01 | Subsidiary 80%; it owns 50% of JV; documented effective economic interest 40%; JV direct fuel 1,000 L, illustrative 2.7 kgCO2e/L | Gross 2.7 t; allocated 1.08 t under equity method. Do not add JV again via parent rollup. | GHG-01/02/16 |
| DEP-02 | Same JV, Meridian has sole documented operational authority; 10 MWh grid energy, hypothetical 0.4 kgCO2e/kWh | 2.7 t direct and 4 t location-based under operational-control method; do not multiply by 40%. If authority unknown, no final result. | GHG-03/04/08 |
| DEP-03 | Same event, equity allocation already embedded in 400 L activity | Reject preallocated input in physical-event contract (or normalize through reviewed provenance); never apply 40% twice. | GHG-02/16 |
| DEP-04 | 2026 event, candidate historical source covers through 2020; only CO2 factor available for all-gas calculation | Reject year mismatch and incomplete gas basis; do not choose build margin, fugitive methane or zero. | GHG-13/14 |
| DEP-05 | Operational-control scenario; verified 6 MWh claim at synthetic 0.05 kgCO2e/kWh; unclaimed 4 MWh at synthetic 0.5 | MB 2.3 t; LB 4 t; combined with 2.7 t S1 = 5.0 or 6.7 t, never 9.0 t. Duplicate claim invalid; approved fallback required. | GHG-09/10/19 |
| DEP-06 | Base-year 50 t, newly acquired operation existed then and emitted 10 t; approved policy triggers restatement; current-period real activity growth 4 t | Comparable base-year 60 t (original 50 t retained). Growth alone does not change base year. If historic activity missing, flag review instead of guessing. | GHG-15/17 |
| DEP-07 | Source rights or allocation revised after approved result | Old authorized snapshot remains fixed subject to applicable retention rights; new run blocked until review. No retroactive factor replacement. | GHG-15/17 |

Desk verification: 1000×2.7/1000=2.7; 2.7×0.8×0.5=1.08; 10000×0.4/1000=4; (6000×0.05+4000×0.5)/1000=2.3; 50+10=60. No runtime test claimed.

## Decision register
#95: source-checked boundary candidate; finance review of complex interests, leases and base-year policy unresolved. #96: source metadata checked, exact artifact rights and row quality, checksum and steward decision pending. #97: issue closed but #107 was research-only; retain independent method/GWP, boundary and factor approval gates. #98: #108 already merged; research may proceed with synthetic evidence, but no market or thermal policy approved. #91 remains the practitioner gate, GAP-03/04/08 stay open. #102 should reconcile this record with canonical scenarios and #92; do not change the concurrent shared gap register.
