# Emission factor catalogue and versioning
Draft v0.1.

## Source register
Candidate sources: [Singapore EMA statistics](https://www.ema.gov.sg/resources/singapore-energy-statistics), [UK government conversion factors](https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting), [US EPA emission factors hub](https://www.epa.gov/climateleadership/ghg-emission-factors-hub), [IPCC emission factor database](https://www.ipcc-nggip.iges.or.jp/EFDB/main.php). Availability, licensing, coverage and suitability must be verified per release; free access does not imply redistribution rights.

## Data contract
Dataset ID, publisher, release/version, source URL, retrieval date, checksum, license and redistribution restrictions; factor ID, activity/fuel, geography, valid period, publication date, numerator/denominator units, value, gas or CO2e basis, GWP basis, lifecycle boundary, method, uncertainty/quality metadata, original row reference, review status.

## Lifecycle
Download permitted source -> archive immutable original with checksum -> parse into staging -> validate schema, units, duplicates and sample values -> review -> publish immutable release -> select for calculation -> supersede without deleting history. Store original files privately when redistribution prohibited; otherwise store permitted normalized data. Never publish restricted source files in public repo.

## Selection
Filter by scope/method, activity, geography, period, unit compatibility, lifecycle boundary and GWP basis. Rank according to approved methodology-specific policy; no universal newest-factor rule. If no match or ambiguous match, route to reviewer. Overrides need reason and evidence. Pin factor revision to calculation. Recalculation with a new release creates new run, not mutation of historical results.

## Checks
Reject invalid dimensions, nonfinite values, missing provenance and unapproved factors. Zero can be valid with evidence. Preserve source precision; use decimal arithmetic and round only at reporting boundary under documented policy. Distinguish publication date from applicability period.
