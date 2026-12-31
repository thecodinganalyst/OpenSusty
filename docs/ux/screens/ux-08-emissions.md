# UX-08 — Emissions and factor interfaces (S07)

Issue #116. Design hypothesis for F10–F13, GHG-01–10/13–20; production work #62/#65/#66/#61. See [walkthrough](../../business-walkthrough.md), [GHG acceptance](../../../playbook/examples/ghg-acceptance.md), [navigation](../information-architecture/navigation.md). Production methodology and jurisdiction-specific data remain pending #95–98 and #91; no external licensing enquiry, real factor acquisition or production implementation.

## Journey and wireframe

Coordinator opens Emissions from the cycle workspace. Reviewer, management approver and assurance practitioner can inspect, not change; other personas are denied. Context is fictional Meridian FY2026, seeded boundary v1 (not an accepted reporting plan).

- **Results & calculation:** factor version selector, explicit sample market evidence toggle, run button; run history and current/stale/failed status; parallel result cards for recorded scope 1, location and market scope 2; findings; expandable manifest line items with exact input revisions, quantities, evidence metadata, formula and factor record.
- **Emission factors (separate S07b menu):** record ID, version, fictional dataset/year, method via record label, units, rights/use restrictions and unavailable external candidate. Selecting a version does not rewrite an existing run. No actual factor value or external dataset in the candidate.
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

### U-15: Source intake and edition history (S07b)
Independent of the annual inventory, the coordinator previews a bundled fictional publisher release and imports it as a blocked candidate. Source, edition, applicable year, provenance, rights, activity, record ID, method, unit and value are visible. Source + edition identifies an append-only release; duplicate imports are refused. A corrected release for the same effective year and a release for a subsequent year are separate editions. Read-only assigned reviewers, management and assurance may inspect; unrelated roles and denied assignments cannot access the screen. Reset removes demo imports. Candidate records are isolated from the existing calculation selectors and manifests, and never auto-promoted. Singapore-first research source names and dispositions are references only, with no live fetching, real files, licence acceptance or external enquiries. Production #62 / RES-04 #96 require artifact-level acquisition rights, checksums, source-specific parsing, durable storage, method/practitioner sign-off and scoped access; see [research catalogue](../../../knowledge/emission-factors/singapore-first-catalogue-v1.md). No production approval. Unit and browser probes cover preview, duplicate refusal, version history, blocked use, role guard and reset.


### U-16: Local fictional spreadsheet intake, review and matching (S07b)
Coordinator confirms fictional data, chooses a UTF-8 CSV/TSV (including Excel exports) or bundled sample, then maps five fields (record ID, activity, method, unit, value) and selects fictional publisher, edition, effective year and geography. Local browser read only; no upload, network, filename storage, real dataset, executable spreadsheet formulas or persistence. Native XLSX/workbook parsing is deferred to vetted, source-specific production adapters. Bound size to 64 KiB, 100 rows, 20 columns and 200 characters per cell; reject malformed quoting, duplicate/missing headers, inconsistent rows, duplicate IDs (case-insensitive), unmapped fields, missing/negative/non-finite values, incompatible publisher/activity/method/unit, invalid metadata or duplicate edition. Explicit zero is permitted. Editing mapping or metadata invalidates preview; commit revalidates. No conversion or inference. The reviewed dataset is immutable; compare two editions of the same source, showing added, removed, changed and unchanged rows with effective-year/geography differences explicit. Assigned Reviewer alone records one immutable sample decision with fixed rationale per edition; rejected/corrected editions require a new version, no self-approval by Coordinator. Sample review is not legal or practitioner approval. Matching preview lists only sample-reviewed exact activity/geography/year rows and does not rank or silently select the newest; other years, geographies, activities, pending or rejected editions yield no match. No candidate ever becomes selectable in actual calculation screens; existing fixed and collected-data run lineage remains unchanged. No real license or acquisition decision. Reset clears candidate and decision history. F10/PB-07/GHG-13/15; #62, #96, #121 remain independently gated.
