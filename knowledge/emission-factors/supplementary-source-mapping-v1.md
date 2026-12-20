# RES-04 supplementary source intake and selection mapping v1 — 2026-12-19 SGT

Refs #96/#62/#97/#98/#101/#91/#102, F10, GAP-04. Extends [intake v1](open-factor-evaluation-intake-v1.md) and [SG-CAT](singapore-first-catalogue-v1.md). Research/evaluation only; no new source approval, public distribution, application database import, production implementation or provider contact.

## Exact NZ artifact

NZ Ministry for the Environment, [Measuring Emissions Catalogue 2026](https://measuringemissionsguide.environment.govt.nz/), [files release ledger](https://measuringemissionsguide.environment.govt.nz/files_download.html), 2026.2 (29 May 2026), [long CSV](https://measuringemissionsguide.environment.govt.nz/files/emission_factors_2026_v2_long.csv), retrieved 2026-12-19; 670,815 bytes; SHA-256 `eea1835f3c6e9d05c210cefcebd91a1ae67a7f692ad62d0369947abd3ada519d`. The catalogue footer links to [Ministry copyright](https://environment.govt.nz/about-this-site/copyright/), CC BY 4.0 International unless otherwise indicated; third-party rights excluded. Attribution retained; no blanket source-specific or output rights clearance. Owner's authorized private evaluation only. Not automatically valid outside NZ.

A separate private offline SQLite package preserves all 11 original columns, source file and record ordinal, exact CSV decimal strings, uncertainty, assumptions, and release digest. 3,252 rows; 898 distinct publisher IDs, 3,244 distinct ID/gas pairs; 1,180 rows use 295 colon-suffixed IDs (retain as opaque publisher identifiers). Eight ID/gas pairs repeat across two medical/refrigerant sections, 16 flagged rows; no deletion/deduplication. 10 negative and 212 zero numeric rows flagged, zero missing/nonfinite values. All quarantined, not selectable. Repeat import, exact row readback, digest, FK and integrity checks passed. First import encountered non-standard publisher IDs; corrected suffix-aware parser and reran twice. No claimed unit/geography validation or independent review. Total staged across separate EMA/DESNZ and NZ packages = 12,055 records; not 12,055 eligible factors.

| Source page/category | Rows (including separate gas components) | Candidate use, not conclusive scope |
|---|---:|---|
| Fuel | 207 | Stationary/mobile direct and fuel upstream must be separated |
| Refrigerant and other gases | 230 | Gas identity, released mass, GWP basis |
| Purchased electricity, heat and steam | 168 | Location, market and upstream separated; NZ only unless row-specific evidence |
| Travel / freight | 2,348 | Scope 3 screening or controlled fleet with compatible boundary |
| Agriculture, forestry and land use | 185 | Specialized methods, deferred |
| Materials and waste / water | 102 | Scope 3 screening |
| Indirect business | 12 | Scope 3 screening |

## Other source dispositions

- Australia DCCEEW [NGA Factors 2026](https://www.dcceew.gov.au/climate-change/publications/national-greenhouse-accounts-factors-2026), August 2026 [report p2](https://www.dcceew.gov.au/sites/default/files/documents/national-greenhouse-accounts-factors-2026.pdf): CC BY 4.0 attribution notice; separate spreadsheet notice/third-party exclusions to inspect. Official site denied browser access (403); original workbook not acquired, no import or bypass. Applicable to Australian corporate estimates, explicitly not NGER statutory reporting.
- [US EPA 2025 Hub](https://www.epa.gov/climateleadership/ghg-emission-factors-hub) contains US/international inputs including IPCC-derived values; [EPA data policy](https://edg.epa.gov/EPA_Data_License.html) domestic public-domain statement is not universal row rights. Remains metadata-only.
- SEFR deferred; no provider enquiry. Local Scope 1 fuel properties/approved gas basis and Singapore-specific thermal/market method still outstanding.

## Candidate mapping and selection supplement EF-MAP/v1

Apply existing [BR-EF-001–005](../methodologies/emission-factor-management.md) and [Scope 1](../methodologies/scope-1-research.md) / [Scope 2](../methodologies/scope-2-research.md) rules. No production source accepted.

| Activity / method | Candidate source class | Required compatible dimensions / reject |
|---|---|---|
| S1 stationary fuel S1-R02/03/04 | Approved local fuel specification first; DESNZ/NZ source only where fuel & geography evidence matches or explicit reviewed proxy | Fuel grade, combustion technology, direct boundary, heat basis, density, unit, fossil/biogenic, gas/GWP; no WTT as direct |
| S1 controlled vehicle S1-R05 | Approved local fuel/distance factor; DESNZ/NZ vehicle candidates | Fuel, vehicle class and period, ownership/control, per-gas vs composite, no double-count fuel & distance |
| S1 refrigerant S1-R06 | Measured released refrigerant mass × approved GWP; DESNZ/NZ GWP-derived factors subject to gas identification/edition | Gas blend and edition, mass loss not equipment capacity; no second GWP to kgCO2e/kg |
| S2 location S2-R02 | Applicable EMA observation-year grid GEF; UK/NZ electricity only for matching market/geography | CO2-only vs required CO2e, physical region and year, direct energy, never build margin or upstream CH4 |
| S2 market S2-R03/04 | Qualifying contractual rate or supplier, then eligible residual mix, then approved grid fallback if allowed | Evidence/retirement/vintage, market, quantity, no claimed zero by default; EMA not residual mix |
| S2 thermal S2-R06 | Supplier/approved compatible heat steam cooling factor; jurisdiction-specific candidates | Delivered energy, heat/cooling basis and allocation; no electric proxy without validated method |
| S3 #101 | Distinct upstream, travel, freight, waste and materials source categories | Screening only; not summed into direct/Scope 2 or treated as full inventory |

EF-MAP-R01/v1: filter eligibility before ranking. For Singapore reporting prefer a reviewed specific local or applicable supplier source; then compatible national data for actual geography; foreign/generic proxy only if the reporting profile independently approves this exact use with evidence and uncertainty. This does not override scope-specific location/market hierarchy, period or legal profile. No match or equal rank unresolved. User-provided factors obey same gates; no bypass or cross-tenant access.

EF-MAP-R02/v1: original source identity includes release digest + exact record ordinal (or cell), not UUID alone. Repeated publisher ID/gas combinations require section and lineage reconciliation, not accidental overwrites or duplicate summation. Preserve signed decimal and real zero only with reviewed activity semantics. Composite kgCO2e rows and gas-component kgCO2e rows are alternatives, not additive with the total; no second GWP. A release date cannot establish measurement year.

## Worked synthetic cases EF-MAP-T01–07 (not application tests)

| Case | Synthetic inputs | Expected |
|---|---|---|
| T01 | SG grid activity 1,000 kWh 2025; mock matching approved CO2-only 0.4 kg CO2/kWh | 400 kg CO2 = 0.4 t CO2; cannot label all-gas CO2e |
| T02 | Same factor, 2026 activity, no proxy approval | unresolved; publication edition not observation year |
| T03 | Controlled boiler 100 L; approved mock direct 2.5 kg CO2e/L; upstream 0.5 kg CO2e/L | 250 kg Scope 1, 50 kg Scope 3 only if separately applicable, never 300 Scope 1 |
| T04 | Mock total 3 kg CO2e/unit and components 2.8 + 0.2; 10 units | 30 kg CO2e, not 60, no further GWP |
| T05 | Two repeated source IDs/gas in separate sections, both numeric 5 | keep distinct source rows; no automatic choice or sum |
| T06 | SG activity with NZ-only electricity factor and no accepted proxy | block selection regardless of open licence |
| T07 | Approved gas release of 2 kg and mock GWP 100; competing preconverted 100 kg CO2e/kg | 200 kg CO2e via either approved compatible method only, no multiplication by GWP again |

Desk arithmetic checked: 1000*0.4=400, 100*2.5=250, 100*0.5=50, 10*(2.8+0.2)=30, 2*100=200. Existing canonical GHG-01/05/07–10/13–17 and GAP-04/08 only; no new canonical scenarios or runtime tests. Next deliverable: private row-level applicable-method mapping for prioritized fuel/refrigerant/grid entries, steward and practitioner review; #62 remains under UX-13 and existing engineering release gates. No expenditure, custom orchestration, all-gas claim or production promotion.
