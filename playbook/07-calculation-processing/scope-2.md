# PB-07-S2 — Purchased energy
Draft v0.2 (research candidate, not approved for production). Reference: [GHG Protocol Scope 2 Guidance](https://ghgprotocol.org/scope-2-guidance).

## Inputs
Purchased/acquired electricity, steam, heat and cooling consumed within boundary; meter, supplier, geography, period, quantity/unit, invoice, contractual instrument evidence and allocation.

See [RES-06 source/rule evaluation and 13 synthetic cases](../../knowledge/methodologies/scope-2-research.md). 2015 guidance remains the research basis; ongoing revision proposals are not adopted. Instrument/market eligibility, factor permissions, and thermal recipe coverage require approval. #98 / #91 / GAP-03/08 gate production use.

## Methods
Location-based: consumption × applicable grid-average or energy-network factor.
Market-based: use qualifying contractual instruments/supplier factors, residual mix or permitted fallback per guidance hierarchy and quality criteria. Track instrument quantity, vintage, market boundary, ownership and retirement; prevent double claims. Where dual reporting is required, report both methods separately; do not add them together. If evidence is missing, use only a documented permitted fallback or mark unresolved.
Use gross grid imports; do not net exports. For self-consumed generation whose attributes have been sold, evaluate both applicable factor hierarchies rather than claiming zero; preserve any Scope 1 generator emissions. Direct-line and thermal energy treatment requires documented method/evidence. Upstream fuel and transmission/distribution losses are assessed in Scope 3 category 3 where relevant.

## Worked example (synthetic)
10,000 kWh × 0.4 kgCO2e/kWh = 4 t location-based.
6,000 kWh qualifying instrument × 0.05 + 4,000 kWh residual mix × 0.5 = 2,300 kg = 2.3 t market-based.
Do not report 6.3 t as Scope 2.

## Checks
Coverage cannot exceed eligible consumption; missing months flagged; distinguish zero factor from missing factor. Store method, factor version and evidence. Confirm applicability of dual reporting and current guidance before production.
