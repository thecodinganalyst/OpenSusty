# Emission factor desk acceptance cases v0.1

Synthetic examples only, not actual emission factors or runtime tests. BR-EF-001–005 v1, F10 / PB-07 / #96 / #62 / GAP-04. Canonical [GHG-13/15](../../playbook/examples/ghg-acceptance.md) retained; GHG-07/08/14 connected cases.

| Case | Hypothetical input | Candidate expected result | Canonical ID / rule |
|---|---|---|---|
| EF-D01 | 100 kWh at approved 0.4 kgCO2e/kWh for matching activity, locality, year and method | 40 kgCO2e / 0.04 t; pin factor revision | GHG-08/13, BR-EF-003 |
| EF-D02 | 30 L with 0.4 kgCO2e/kWh, no physical conversion evidence | Reject dimensions; unresolved | GHG-13, BR-EF-005 |
| EF-D03 | 1 MWh with 0.4 kgCO2e/kWh | Convert to 1000 kWh, 400 kgCO2e / 0.4 t; record conversion | GHG-13, BR-EF-005 |
| EF-D04 | 2026 Singapore activity, approved table ends 2020 and policy forbids proxy | No match, no newer/older default | GHG-15, BR-EF-003 |
| EF-D05 | Two distinct compatible equally ranked factors | Deterministic unresolved ambiguity, not newest or random selection | GHG-15, BR-EF-003 |
| EF-D06 | Same file digest reimported; then provider corrects same edition with different digest | First is no-op; correction new quarantined artifact and release revision | GHG-15, BR-EF-002 |
| EF-D07 | Source cell blank or missing in corrected release | Remains null/unavailable; reject missing-factor calculation | GHG-14/15, BR-EF-002 |
| EF-D08 | Source numeric zero with provenance and valid method | Preserve zero; do not confuse it with no data | GHG-14, BR-EF-002 |
| EF-D09 | 100 kWh approved result 40 kgCO2e using v1; v2 explicitly approved at 0.5 for same period | Old result remains 40; new approved run 50 kgCO2e; changed results reopen review | GHG-15, BR-EF-004 |
| EF-D10 | Free-view factor, offline import/redistribution rights not known | Block import; no private-bucket workaround | GHG-15, BR-EF-001 |
| EF-D11 | Internal-use allowed but redistribution denied | No public source/factor dataset export; data steward reviews allowed report result scope | GHG-15, BR-EF-001 |
| EF-D12 | 2 kgCO2e factor supplied plus requested GWP multiplier | Reject extra GWP; composite already converted | GHG-07, BR-EF-005 |
| EF-D13 | CO2-only grid generation factor selected where method needs all-gas CO2e; BM and MEF also present | Do not relabel/combine automatically; require approved method and coverage | GHG-13, BR-EF-003/005 |
| EF-D14 | Tenant A supplier factor exactly matches; tenant B activity | Not eligible for B; no shared discovery; approved fallback or unresolved | GHG-15, BR-EF-001/003 |

Desk checks only: 100 × 0.4 = 40 kg; 1 MWh = 1000 kWh, 1000 × 0.4 = 400 kg; 100 × 0.5 = 50 kg. No real factor values or GWP numbers taken from publisher. Reviewers: unassigned; approvals pending. No change to canonical acceptance IDs, no validated runtime coverage.
