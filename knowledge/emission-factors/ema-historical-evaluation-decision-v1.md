# EMA historical grid factor — private evaluation record v1

2026-12-18 SGT | RES-04 #96, F10 #62, GAP-04; linked to #98 Scope 2 and #102 reconciliation. Status: **ACQUIRED / STRUCTURAL CHECK PASSED / PRIVATE EVALUATION ONLY**. No approved normalized row, production factor, public data redistribution, practitioner or legal sign-off.

## Exact source and rights decision

- Publisher: Energy Market Authority (EMA), Singapore; [official data catalogue](https://data.gov.sg/datasets/d_3de362b580b2dd2fd50cc1006d4edd4f/view), dataset ID `d_3de362b580b2dd2fd50cc1006d4edd4f`. Catalogue release last updated 2024-06-06; observation years 2005–2020, not a 2024 or current-year factor.
- Catalogue explicitly identifies [Singapore Open Data Licence v1.0](https://data.gov.sg/open-data-licence). The grant permits commercial and noncommercial reuse subject to its full conditions, attribution, exclusions, limitations and indemnity. Rights to third-party material or other EMA artefacts are not inferred. No substantive legal opinion.
- Owner decision (2026-12-18 SGT): explicitly authorized private evaluation download of this exact historical dataset under those conditions. Acquisition and retention of the original in private evaluation storage only; no authorization for public redistribution, hosted production calculation, tenant export or other datasets. Any expanded use requires a separate recorded decision, licence/attribution review, steward and method approval.
- Attribution for this record: Energy Market Authority (2021), *Electricity Grid Emission Factors and Upstream Fugitive Methane Emission Factor* (2024) [dataset], data.gov.sg, retrieved 2026-12-18. Licence link above. No publisher endorsement implied.

## Acquisition manifest (ACQ-01/v1 step 3)

| Field | Observed |
|---|---|
| Candidate release ID (research only) | EMA-HIST-GEF-2005-2020-20240606/v1 |
| Original file name | ElectricityGridEmissionFactorsandUpstreamFugitiveMethaneEmissionFactor.csv |
| Acquisition route | Catalogue Download CSV control; official public site; 2026-12-18 SGT |
| Actual bytes | 549 |
| SHA-256 (original bytes) | `ecc6b8e39f809fae764b0548556bcbe6c9d1d65494568a86e25955eb83a79e14` |
| Retention | Private owner evaluation copy saved; no raw bytes or factor rows committed. No application ingestion. |
| Version meaning | This identity pins exact bytes; a changed digest or updated edition is a separate candidate release and requires review. |

Initial direct API attempt returned HTTP 403; official catalogue download succeeded. Browser-delivered bytes were read locally as UTF-8 CSV and validated using Python standard library CSV, Decimal and SHA-256; no dependency installation or cloud resource.

## Structural and semantic checks (ACQ-01/v1 step 4, partial)

| Check | Actual outcome |
|---|---|
| Header | Exactly four columns: `year`, `avg_opt_margin_kgco2-per-kwh`, `build_margin_kgco2-per-kwh`, `upstream_fugitive_methane_emission_factor_kgch4-per-kwh` |
| Row count, coverage | 16 rows; 16 unique years; range 2005–2020 inclusive |
| Values | All entries finite positive numeric; no blanks detected by this check |
| Units and meaning | Catalogue matches operating margin and build margin in kg CO2/kWh and upstream fugitive methane in kg CH4/kWh |
| Row-level independent source comparison / methodology | Pending; structural checks are not a steward or practitioner approval |
| Original / normalized precision and transformation | Original preserved; no row conversion or production import tested |

For Scope 2 location-based research, only the historical average operating margin is a candidate for grid generation CO2 of the corresponding year and geography. The build margin describes a different facility population; do not substitute it. Upstream methane is a distinct gas and upstream boundary, not a direct substitute for grid CO2, residual mix or CO2e. The candidate cannot alone establish comprehensive Scope 2 CO2e. No market-based factor, contractual instrument, current factor or Scope 1 fuel factor is supplied. The newer [EMA Singapore Energy Statistics](https://www.ema.gov.sg/resources/singapore-energy-statistics/chapter2) series is a separate source lead; exact artifact rights and acquisition decision remain pending.

## Evaluation cases (original synthetic numbers, not EMA data)

- EMA-EV-T01: 10,000 kWh with toy 0.40 kg CO2/kWh gives 4,000 kg CO2 = 4 t CO2. Provenance must pin observation year, release, exact row, units, methodology and boundary; do not label as all-gas CO2e.
- EMA-EV-T02: 2026 grid electricity must reject this 2005–2020 release for automatic year matching; no interpolation, extrapolation or latest-row default.
- EMA-EV-T03: reject build margin substitution and upstream CH4 addition as if kg CO2/kWh; a separately authorized method and compatible gas/GWP are needed.
- EMA-EV-T04: same bytes/digest are idempotent; any changed digest is separately quarantined and reviewed; no silent replacement of previous results.
- EMA-EV-T05: private staging permits structural evaluation only; block shared catalogue promotion, customer export and public factor files.

These are desk cases, not executable application tests or canonical IDs. Cross-reference [ACQ-01/v1](factor-acquisition-and-versioning-v1.md), [rights worksheet](source-rights-review-v1.md), [Scope 1/2 practitioner package](../validation/scope-1-2-practitioner-review-pack-v1.md), GHG-13/14/15/17, RP-09/11/13/14 and GAP-04.

## Remaining gates

1. Rights owner/reviewer must record separate allowed uses for exact current Singapore factor artefacts, normalized storage, report evidence and redistribution; retain licence/attribution and termination handling.
2. Steward checks every relevant row against source release, original decimals, units, geography, coverage, missing values, quality and eligible year; exact transformation/row IDs and import checks under #62.
3. Scope 2 method/practitioner confirms actual source boundary, gas coverage, electricity method, missing-year and contractual instrument treatment (#98/#91). No approval inferred from this owner decision.
4. Independent reconciliation #102 remains provisional; no #96/#3 closure or new canonical acceptance count. No changes to application, UX, infrastructure, production or paid services; USD20 ceiling unchanged.

## Subsequent evidence — 2026-12-20

[SG-COV-E01](singapore-activity-coverage-v1.md) records the private comparison to separately acquired SES 2026 T2.3; [EMA-REC/v1](ema-series-reconciliation-v1.md) now distinguishes documented older CDM method from current weighted net-generation method, with no proven exact changeover or revision cause. Preserve both releases and original units; legacy OM candidate not automatically equivalent to GEF. This updates earlier source-lead status only; no shared/export rights, independent row-method verification, approved factor or production import. Owner declines provider enquiries.
