# UX-08 — Emissions and factor interfaces (S07)

Issue #116. Design hypothesis for F10–F13, GHG-01–10/13–20; production work #62/#65/#66/#61. See [walkthrough](../../business-walkthrough.md), [GHG acceptance](../../../playbook/examples/ghg-acceptance.md), [navigation](../information-architecture/navigation.md). Production methodology and jurisdiction-specific data remain pending #95–98 and #91; no external licensing enquiry, real factor acquisition or production implementation.

## Journey and wireframe

Coordinator opens Emissions from the cycle workspace. Reviewer, management approver and assurance practitioner can inspect, not change; other personas are denied. Context is fictional Meridian FY2026, seeded boundary v1 (not an accepted reporting plan).

- **Results & calculation:** factor version selector, explicit sample market evidence toggle, run button; run history and current/stale/failed status; parallel result cards for recorded scope 1, location and market scope 2; findings; expandable manifest line items with exact input revisions, quantities, evidence metadata, formula and factor record.
- **Factor catalogue:** record ID, version, fictional dataset/year, method via record label, units, rights/use restrictions and unavailable external candidate. Selecting a version does not rewrite an existing run. No actual factor value or external dataset in the candidate.
- **Scope 3 screening:** 15 category rows with preliminary status only; no automatic relevance exclusions or calculated totals. Future design needs evidence and rationale review.

On narrow screens, sections stack and input tables scroll locally; native labelled selects, visible text status, keyboard buttons and details controls. The fixture is resettable, no data is persisted.

## Acceptance examples

| Probe | Expected illustrative behavior |
|---|---|
| Seed | Diesel 1,000 L × 2.7 = 2.70 t; electricity 10,000 kWh × 0.4 = 4.00 t, 11/12 approved; market unavailable. |
| New version | v2 0.42 gives 4.20 t; run 1 stays 4.00 t. |
| December | Only approved revision contributes; 1,000 kWh adds 0.40 at v1; approved zero changes coverage not emissions; previous manifest stale. |
| Market toggle | Synthetic Jan–Nov contract 6,000 × 0.05 plus residual 4,000 × 0.5 = 2.30 t; no December extrapolation, no addition to location result. |
| Missing/unsupported | No total, finding rather than zero; fuel factor incompatible with electric method; external rights unverified, no value. |
| Failed execution | Simulated electricity failure yields unavailable results, preserves prior snapshots and successful fuel line. |
| Scope 1 coverage | Fuel example only; refrigerants and additional sources unresolved; no annual completeness claim. |
| Scope 3 | 15 categories; status only, no numeric result or exclusion. |
| Denial/reset | Mutations restricted to coordinator in mock model; reset restores seed and screening. |

The dashboard continues to show the original seed-factor summary of approved records; versioned runs are independent until integrated at UX-12. No market eligibility, GWP, real emissions factor, conversion or regulatory methodology is established. No run constitutes management approval or release; UX-09/10 address those flows. Unit and Playwright tests exercise the synthetic scenarios.


### U-13c: Collected-data illustration (separate workspace)
Emissions opens the generated collection tab when a current request batch or prior collected run exists. Count all current scheduled requests, sample-reviewed requests and eligible illustration inputs; never interpret counts as inventory completeness. Only reviewed, lineage-consistent FY2026 electricity (kWh) and stationary diesel (L) from the sample operational-control proposal are eligible, with existing fictional factor records. Electricity v1/v2 can be selected; missing, incompatible or rights-blocked records yield findings. Stationary diesel v1 is pinned. No real factor data, conversions, allocations, market method, mobile fuel, petrol, natural gas, refrigerant leakage or Scope 3 computation. Explicit reviewed zero is distinct from unknown; estimates retain their method. Duplicate source/period records are blocked, and missing/returned/unreviewed/unsupported records remain visible, not zero. Every run snapshots request ID, source, period, entity/facility, activity, prior submission event/evidence, sample review event/rationale and exact factor ID/version/unit/value. Selection or input changes never rewrite prior runs; stale batches cannot be calculated. Reviewer/assurance read-only under the existing access gate. The fixed inventory, dashboard summary, approval and release fixtures remain strictly independent; collected-data runs cannot feed report or approved coverage. F10–14/PB-07/GHG-01/04/08/13–18 candidate UX only; owner UX-13, practitioner and licensing gates unchanged.


### Shared annual period
U-14 selects the active generated-data calculation tab for new reporting years. Original FY2026 runs and factors remain pinned and inspectable; the fixed fixture becomes read-only. New-year generated requests can be collected and reviewed, but FY2026 synthetic factors cannot be extrapolated, so calculations remain blocked for later years. Approval/disclosure workspaces do not use old-year metrics as current results. Audit and released references retain original period. No new factor dataset or production readiness.
