# PB-07-S1 — Direct GHG emissions
Draft v0.2 (research candidate, not approved for production). Reference: [Corporate Standard](https://ghgprotocol.org/corporate-standard), [calculation tools](https://ghgprotocol.org/calculation-tools-and-guidance).

## Sources and inputs
Stationary combustion (boilers, generators), mobile combustion (controlled vehicles), process emissions, fugitive releases (refrigerants). Capture source ID, activity period, quantity, unit, fuel/gas type, evidence, method and boundary allocation.

See [RES-05 source/rule evaluation and 12 synthetic cases](../../knowledge/methodologies/scope-1-research.md). The research identifies required source, factor and GWP compatibility, fuel reconciliation, separate gas coverage, mobile-source limitations, refrigerant balance conditions and unresolved process recipes. #97 / #91 / GAP-03/08 gate production use.

## Methods
- Fuel-based: activity × compatible emission factor. For gas-specific factors, convert each gas mass to CO2e using approved GWP set and sum; never multiply an already CO2e factor by GWP.
- Direct measurement or process mass balance where appropriate: retain measured gas mass, method, calibration and uncertainty.
- Refrigerants: use documented leakage or mass balance; purchases alone are not necessarily emissions. Convert emitted mass by gas-specific GWP.
- Separate biogenic CO2 reporting where required; account for applicable CH4/N2O. Do not subtract offsets from gross inventory.

## Worked examples (synthetic factors, not real defaults)
Diesel 1,000 L × 2.7 kgCO2e/L = 2,700 kg = 2.7 tCO2e. Equity share 40% yields 1.08 t.
Refrigerant release 2 kg × illustrative GWP 1,000 = 2 tCO2e.
Gas-specific example: 100 kg CO2 + 1 kg CH4 × illustrative GWP 28 = 128 kgCO2e.

## Checks
Reject incompatible units, missing factors, duplicate records and unsupported methods. Negative activity requires documented correction workflow. Distinguish actual, estimated and missing. Retain gas coverage and factor boundaries; upstream fuel lifecycle emissions belong in relevant Scope 3 category, not direct combustion.
