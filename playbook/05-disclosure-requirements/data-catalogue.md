# PB-05 — Data catalogue and disclosure mapping
Draft v0.1 | 2026-12-10

## Definitions
A metric definition describes a reportable measure; an activity definition describes an input to a calculation; a narrative definition describes qualitative evidence. A disclosure requirement belongs to a specific framework version and clause. Many requirements may reference one metric, but mapping does not establish equivalence.

| Key | Type | Input unit | Suggested owner | Evidence | MVP |
|---|---|---|---|---|---|
| FUEL_STATIONARY | Activity | L, kg, m3, kWh as applicable | Facilities | Fuel invoices, logs | Yes |
| FUEL_MOBILE | Activity | L, kg | Fleet | Fuel cards, logs | Yes |
| REFRIGERANT_RELEASE | Activity | kg by gas | Facilities | Service logs, mass balance | Yes |
| PROCESS_GAS | Activity | kg by gas or method-specific | Operations | Process logs | Conditional |
| PURCHASED_ELECTRICITY | Activity | kWh, MWh | Facilities | Bills, meter readings | Yes |
| PURCHASED_HEAT_STEAM_COOLING | Activity | kWh, GJ or compatible | Facilities | Supplier bills | Conditional |
| ENERGY_INSTRUMENT | Evidence/activity | kWh, MWh | Procurement | Contract, retirement proof | Conditional |
| GHG_SCOPE1 | Calculated metric | tCO2e | Sustainability | Approved calculation | Yes |
| GHG_SCOPE2_LOCATION | Calculated metric | tCO2e | Sustainability | Approved calculation | Yes |
| GHG_SCOPE2_MARKET | Calculated metric | tCO2e | Sustainability | Approved calculation | Conditional |
| WATER_WITHDRAWAL | Activity | m3 | Facilities | Water bills | Later |
| WASTE_GENERATED | Activity | kg, t by type | Operations | Waste manifests | Later |
| EMPLOYEE_HEADCOUNT | Metric input | persons at reference date | HR | Aggregated HR extract | Later |
| GOVERNANCE_OVERSIGHT | Narrative | text | Governance | Approved minutes/policy | Later |

Conditional means method and capability must be confirmed; never imply complete Scope 1/2 coverage when unsupported sources exist. Units are illustrative; definitions constrain valid dimensions, measurement basis, aggregation, granularity, required dimensions, evidence, sensitivity and validation rules.

## Mapping contract
Requirement ID/version/clause, applicability decision, definition revision, mapping type (direct, derived, partial, narrative), transformation, required disaggregation, coverage gap, reviewer. A single metric may be reused only if period, boundary, method and units match. Keep framework-specific qualifiers. No official clause mappings approved in this draft.

## Lifecycle
Draft -> review -> publish immutable definition revision -> supersede. Requests pin definition revision. Changes require impact assessment; historical records remain interpretable. Tenant-specific definitions are isolated and cannot silently override standard definitions.
