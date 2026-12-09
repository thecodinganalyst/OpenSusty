# GHG accounting acceptance scenarios
All factors/GWPs synthetic; expected results are business test specifications, not executed tests.

| ID | Scenario | Expected |
|---|---|---|
| GHG-01 | 1,000 L diesel × 2.7 kgCO2e/L | 2.7 t Scope 1 |
| GHG-02 | Same source, 40% equity share | 1.08 t Scope 1 |
| GHG-03 | 40% ownership but operational control confirmed | 2.7 t under operational control |
| GHG-04 | Control unknown | Unresolved boundary; no final total |
| GHG-05 | 2 kg refrigerant × GWP 1,000 | 2 t Scope 1 |
| GHG-06 | 100 kg CO2 + 1 kg CH4 × GWP 28 | 0.128 t Scope 1 |
| GHG-07 | CO2e factor with GWP supplied again | Reject double conversion |
| GHG-08 | 10 MWh × 0.4 kgCO2e/kWh | 4 t location-based Scope 2 |
| GHG-09 | 6,000 kWh × 0.05 + 4,000 × 0.5 kgCO2e/kWh | 2.3 t market-based; separate from 4 t location-based |
| GHG-10 | Instrument covers 12,000 kWh, consumption 10,000 | Flag excess allocation; no double claim |
| GHG-11 | 2 t freight × 100 km × 0.1 kgCO2e/t-km | 0.02 t Scope 3 category 4 |
| GHG-12 | SGD 1,000 × 0.2 kgCO2e/SGD matching price year | 0.2 t category 1 |
| GHG-13 | Litres with kgCO2e/kWh factor and no conversion | Reject incompatible dimensions |
| GHG-14 | December invoice missing | Incomplete; not zero |
| GHG-15 | New factor release after approved run | Historical result unchanged; new run requires review |
| GHG-16 | Duplicate invoice/activity | Flag duplicate before aggregation |
| GHG-17 | Boundary revision after approval | Affected approvals invalidated; old snapshot retained |
| GHG-18 | Unscreened Scope 3 category | Unresolved, not excluded |
| GHG-19 | 2.7 t Scope 1 + 4 t location-based Scope 2 | 6.7 t combined; alternative market-based total 5.0 t |
| GHG-20 | Offset purchase 1 t against 2.7 t gross Scope 1 | Gross remains 2.7 t; offsets separate |

Assert input revisions, factor IDs, method/GWP versions, units, boundary allocation, evidence and review state. Test decimal precision and aggregation separately.
