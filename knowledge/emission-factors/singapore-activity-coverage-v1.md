# Singapore activity coverage and gap register — SG-COV/v1

2026-12-19 SGT | Refs #96/#62/#95/#97/#98/#101/#91/#102 and #128; F10, GAP-03/04/08. Owner confirmed Singapore-first, pause broad country acquisitions. Extends [SG-CAT/v1](singapore-first-catalogue-v1.md), [EF-MAP/v1](supplementary-source-mapping-v1.md) and [Scope 1 shortlist](singapore-scope-1-source-shortlist-v1.md). Current corporate prototype only, not statutory assurance or production factor acceptance.

## Local primary source checks (2026-12-19)

| Lead | Evidence / use | Decision |
|---|---|---|
| SG-COV-S01 | [GreenGov.SG FY2024 report](https://www.greenplan.gov.sg/files/fy24_greengov_sg_report.pdf#page=76), §9.2.7 p76; [official report index](https://www.greenplan.gov.sg/key-focus-areas/green-government/). Public-sector operational-control inventory uses IPCC 2006 Vol 2 ch2/3 except local town gas, with NCVs from the GHG Protocol cross-sector tool. Its fuel table expresses carbon in tC/TJ, CH4 and N2O in kg/TJ. | Reference only; no exact factor-data reuse grant established, upstream rights and applicability unresolved. Do not copy table or use public-sector factors automatically for a corporate inventory. Town gas is an important separate local lead, not interchangeable with natural gas/LPG. |
| SG-COV-S02 | [NEA National GHG Inventory 2024](https://www.nea.gov.sg/docs/default-source/cmd-documents/ghg-documents/nid-2024.pdf), ch3 tables 33–35; see SG-S1-01/02 for source limits. | Reference only; national inventory and statutory monitoring are not corporate default factors. |
| SG-COV-S03 | [EMA SES ch2](https://www.ema.gov.sg/resources/singapore-energy-statistics/chapter2), 2026 edition; exact artifact in [intake](open-factor-evaluation-intake-v1.md). | Private evaluation staged, 2005–2025 observations; three distinct series; only GEF candidate for location grid CO2. No 2026 observation; not an all-gas rate or residual mix. |
| SG-COV-S04 | [PUB Annual and Sustainability Report 2024/25](https://www.pub.gov.sg/-/media/PUB/Publications/Report/PDF/PUB_ASR_2025.pdf#page=52), appendix 3 reporting fundamentals pp52–53. Its water intensity includes specified sector operations, external facility emissions and specified used-water/sludge emissions, normalized by Singapore water demand. | Reference only; not a separate universal purchased-water-only or wastewater treatment factor. Do not double count or copy source values; rights and customer-level allocation unresolved. |
| SG-COV-S05 | Singapore supplier/tenant actual fuel specification, dated service records, electricity contracts, purchased thermal bills. | Evidence pathway, no records acquired. Tenant permissions, segregation, provenance, method and review required; not blanket shared catalogue. |
| SG-COV-S06 | [SEFR](source-evaluation.md), existing restriction review. | Deferred, no provider contact or registration. |

No new numerical third-party values or source files reproduced. UK/NZ staged releases are supplementary candidate libraries, not Singapore defaults; no new country download needed until an actual activity/geography requirement justifies it. Australia/US remain leads only.

## P0: minimum Singapore corporate Scope 1/2 activity coverage

Status meanings: **STAGED** = exact local source privately acquired, not selectable; **REFERENCE** = local methodology reference, not acquired factor; **EVIDENCE** = supplier/tenant pathway but inputs absent. No status implies rights or practitioner acceptance. Method references are existing candidate rule IDs, not new canonical requirements.

| ID | Activity | Method / candidate source | Current status and specific closure evidence |
|---|---|---|---|
| SG-COV-01 | Stationary natural gas | S1-R02/03/04; S01/02/05 | REFERENCE; grade, actual quantity, conversion and NCV, direct per-gas factors, combustion type and approved GWP; no town gas substitution |
| SG-COV-02 | Stationary town gas | S1-R02/03/04; S01/05 | REFERENCE; distinct Singapore gas specification, period and unit, country-specific rate basis and rights; no extrapolation from billing energy without basis |
| SG-COV-03 | Stationary diesel | S1-R02/03/04; S01/02/05 | REFERENCE; grade, density/NCV if required, generator/boiler type, direct gas basis; no WTT in S1 |
| SG-COV-04 | Stationary petrol | S1-R02/03/04; S01/02/05 | REFERENCE; fuel grade, direct stationary not vehicle distance, compatible units and gas basis |
| SG-COV-05 | Stationary LPG | S1-R02/03/04; S01/02/05 | REFERENCE; mix and unit/energy basis, direct gas factors; foreign fuel composition not assumed |
| SG-COV-06 | Controlled petrol vehicles | S1-R05; S01/02/05 | REFERENCE; actual fuel preferred, vehicle technology/class and direct CH4/N2O basis, no fuel+distance double count |
| SG-COV-07 | Controlled diesel vehicles | S1-R05; S01/02/05 | REFERENCE; actual fuel preferred, vehicle class and control, direct non-CO2 gas basis, no WTT |
| SG-COV-08 | Refrigerant releases | S1-R06; SG-S1-04/05/06/08 and S05 | EVIDENCE; gas identity/blend, actual release/mass balance, approved GWP edition/metric and exact data rights; no generic air-conditioning factor |
| SG-COV-09 | Purchased electricity location | S2-R02; S03 | STAGED; exact year, regional boundary, original unit and CO2-only basis, source rights and method gate; unresolved 2026 unless explicitly reviewed time proxy |
| SG-COV-10 | Purchased electricity market | S2-R03/04; S05 | EVIDENCE; supplier/contract/instrument, retirement, geography/vintage, eligible residual mix or reviewed fallback; no default zero |
| SG-COV-11 | Purchased cooling | S2-R06; S01/05 | EVIDENCE; delivered energy denominator, supplier rate and allocation; no unvalidated electricity conversion |
| SG-COV-12 | Purchased heat/steam | S2-R06; S05 | EVIDENCE; delivered heat/steam unit and quality, allocation, supplier factor/period, boundary; no arbitrary boiler efficiency |

Coverage denominator is 12 activity-method rows, not inventory completeness: 1 STAGED (local grid), 7 REFERENCE (combustion), 4 EVIDENCE (refrigerants, market, thermal); **0/12 approved**. A source being open or staged does not imply it covers every activity, every gas or reporting year. Applicability assessed for each actual tenant; not-applicable categories require evidence, not zero by default. Specialized process emissions, on-site generation/export allocation, fugitive non-refrigerant gases and biogenic treatment require further reviewed methods where relevant; not silently excluded from an actual reporting boundary.

## P1: Scope 3 screening only (#101)

| Activity | Next evidence | Boundary |
|---|---|---|
| Business travel, freight, commuting | Actual origin/destination, travel mode, freight mass/distance; staged UK/NZ candidates only with approved compatible geography/method | Separate categories; controlled vehicle activity belongs in S1 as applicable |
| Fuel and energy upstream | Explicit WTT or transmission/loss method and local grid/fuel applicability | Never add to S1 or substitute for S2 direct grid |
| Waste | Local contractor treatment routes, material, weights, year, allocation | Do not use foreign landfill rates for incineration by default |
| Purchased water / wastewater | PUB S04 context, supplier-specific documented denominator and included operations | No independent water+wastewater summation with overlapping intensity |
| Purchased goods/services | Supplier product evidence or approved screening proxy and spend/currency/price year | Screening only, no unsupported full value-chain or sector-wide claim |

## Candidate validation supplements (not production rules)

SG-COV-R01/v1: Before ranking under EF-MAP-R01, validate chemical quantity vs carbon mass vs CO2 vs CO2e, heating basis and denominator. Convert elemental carbon to CO2 using molecular mass ratio only for a CO2 calculation from carbon mass. CH4/N2O mass remains separate until approved GWP conversion. Do not apply 44/12 to already expressed CO2, or use a gross calorific value with an NCV-based rate without a justified conversion. Supplier data and statutory methods retain their own eligibility restrictions.

SG-COV-R02/v1: Keep an activity-level coverage ledger with boundary applicability, source release/record, geography, period, original unit and gas basis, technical evidence, rights decision (evaluation, storage, hosted, output, distribution), steward/practitioner decision and unresolved reason. Missing or incompatible input stops final eligible result under the existing profile; do not infer zero or substitute a foreign factor. Independent review must assess any explicit proxy.

| Synthetic desk case (invented inputs, not source values) | Expected |
|---|---|
| SG-COV-T01: 0.002 TJ on compatible NCV basis, mock 10 tC/TJ | 0.02 tC × 44/12 = 0.073333… t CO2 (73.333… kg); no further carbon conversion |
| SG-COV-T02: same energy, invented 2 kg CH4/TJ and 1 kg N2O/TJ | 0.004 kg CH4, 0.002 kg N2O; no total CO2e until approved GWP basis |
| SG-COV-T03: same rate but input energy only on gross basis | Block until conversion evidence, do not pretend NCV |
| SG-COV-T04: town gas activity with only a natural gas factor | Unresolved unless a separately approved compatible proxy is evidenced |
| SG-COV-T05: grid CO2 rate, no non-CO2 rate | Report CO2 basis only if permitted, no all-gas CO2e claim |
| SG-COV-T06: aggregate sector water intensity includes wastewater, proposed second wastewater rate | Block overlap pending boundary-specific allocation |

Arithmetic desk check: 0.002×10×44/12×1000=73.333…, 0.002×2=0.004, 0.002×1=0.002. The following metadata-level private row triage supplements the document mapping; no independent scientific verification or runtime tests claimed. Existing GHG-01/05/07–10/13–17 and GAP-03/04/08 traceability unchanged in count; these cases supplement them.

## Next actions under existing issues

1. #96: follow up the exact EMA and UK/NZ private row triage below with historical series-definition reconciliation, original method/lineage and rights review. Keep all unapproved rows quarantined. No blanket target count.
2. #97/#98 and #91: assemble activity-level Scope 1/2 candidate decisions with explicit method, gas/GWP, units, period, proxy policy and steward/practitioner acceptance; document missing and not-applicable sources. No independent approval presumed.
3. #102/#128 reconcile coverage state and candidate cases only after evidence is eligible; keep production #62 and UX-13/owner resumption gate intact. No new issues, live DB, public factor pack, provider enquiry, paid service or cloud spend. Public prototype uses only synthetic fixtures.

## Private row triage — SG-COV-E01/v1, 2026-12-19

Read-only SQL inspection of existing private evaluation SQLite files and historical CSV; no copying factor values into repository. All four original EMA/DESNZ/NZ artifact SHA-256 digests matched [intake](open-factor-evaluation-intake-v1.md) and [supplementary intake](supplementary-source-mapping-v1.md); both SQLite integrity checks returned ok and FK checks returned no violations. Status counts: EMA/DESNZ 7,098 quarantined and 1,705 missing; NZ 3,252 quarantined. Historical CSV separately checked SHA-256 `ecc6b8e39f809fae764b0548556bcbe6c9d1d65494568a86e25955eb83a79e14`, 16 annual rows. Staging total remains 12,055, excluding separately retained historical CSV.

### SG-COV-09: local electricity exact series mapping

| EMA SES 2026 T2.3 source cell span | Observation years / rows | Decision |
|---|---|---|
| B6:V6 | 2005–2025, 21 | Grid CO2 intensity candidate, kg CO2/kWh; all quarantined |
| B7:V7 | 2005–2025, 21 | Build margin CO2; exclude as location-based grid average |
| B9:V9 | 2005–2025, 21 | Upstream fugitive CH4; separate upstream candidate, not direct grid |

Private 2005–2020 comparison by year and source-series mapping (historical operating-margin field vs current grid series is a **comparison hypothesis**, not proven equivalence). Decimal exact matches, then rounding newer value to historical decimal places (half-up diagnostic only, not source-defined policy):

| Historical field vs SES series | Exact equal | Equal only after rounding | Still different |
|---|---:|---:|---:|
| Average operating margin vs GEF | 1 | 1 | 14 |
| Build margin vs build margin | 0 | 0 | 16 |
| Upstream methane vs upstream methane | 3 | 13 | 0 |

Do not label all discrepancies revisions: series identity, definitions, methodology, rounding and vintage need reconciliation. Preserve both release IDs, do not overwrite historical values or assert equivalent GEF from legacy operating margin without evidence. Newest observation remains 2025, not 2026. No factor has been published or promoted.

### Narrow UK/NZ method candidate triage (not applicable local defaults)

Read-only filters selected source category and explicit fuel families, then counted source rows; no values, full extracted table or tenant data distributed.

| Release / candidate filter | Count | Disposition |
|---|---:|---|
| DESNZ Scope 1 gaseous/liquid fuels, seven exact petrol/diesel/natural gas/LPG product/blend labels | 112, zero missing | Separate fuel blends, unit (gross/net energy, mass or volume), composite vs gas-specific CO2e. Candidate evidence for SG-COV-01/03–07 only after method and representativeness review; not a dedicated town-gas factor. Mobile-specific method still needed. |
| NZ stationary commercial/industrial natural gas (two unit bases), diesel, LPG | 32 | No repeated ID/gas, negative or zero flags within filter; geography/technology and heating basis unresolved. No stationary petrol row identified by this exact filter (not proof of absence). |
| NZ transport diesel and regular/premium petrol | 12 | No repeated ID/gas, negative or zero flags within filter; distinct grades/direct factors; no ownership or geographic applicability inferred. |
| DESNZ refrigerant and other Scope 1 rows | 498, 139 missing | Gas identity, reporting boundary, GWP basis and missing data require review; preconverted kgCO2e/kg not GWP applied twice. No general gas-specific approval. |
| NZ refrigerant/medical gas pages | 230, 16 repeated-ID/gas flags | Medical subset not automatically refrigerants; reconcile repeated IDs/sections and CO2-labelled vs total CO2e rows; don't sum alternatives. |

These are candidate groups and row counts, not distinct eligible factors. Exact release digest and original cell/record ordinal remain in private database. Independent practitioner/steward must verify source method, gas identity, GWP, rights and local applicability. No foreign proxy accepted; no public dataset, application import, or expenditure.
