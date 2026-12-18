# Factor acquisition and versioning — operational design candidate v1

2026-12-18 SGT | #96/#62; F10, GHG-13/15/17, GAP-04. Clarifies the existing [factor management contract](../methodologies/emission-factor-management.md), [rights decision worksheet](source-rights-review-v1.md), and [Singapore Scope 1 shortlist](singapore-scope-1-source-shortlist-v1.md). No new runtime architecture, scheduler, service, data or terms acceptance; research design only.

## Why a source snapshot and version?

Activity data multiplied by a compatible rate yields gas mass or CO2e depending on the rate basis. A factor is an external reference, not a constant in Java code. Electricity generation mix, fuel/technology assumptions, scientific GWP revisions, errors and publisher licence changes affect eligibility or calculation. Publication date, observation year, valid activity interval, acquisition date and approval date differ. Some activity evidence is actual measurement and needs no generic activity factor; gas mass may still require a GWP. Avoid acquired copies when direct measurement or tenant-owned lawful evidence is sufficient.

Compare a synthetic 10,000 kWh in two periods at toy factors 0.42 and 0.38 kg CO2e/kWh: 4.2 vs 3.8 t, unchanged activity but 9.52% lower result. That is not evidence of energy efficiency. A factor issued later correcting the earlier period is a new revision; compare explicitly, preserve original report, obtain approval before restatement. A newer release covering a different year is not a correction.

## Proposed low-cost manual acquisition and review flow (ACQ-01/v1)

| Step | Owner, artefact and fail-closed decision |
|---|---|
| 1 Scope | Steward identifies source/row, intended use (archive, hosted calculation, export, redistribution), period/region/technology/gas and link. Source is metadata-only by default. |
| 2 Rights | Owner/rights reviewer documents exact permission, limits, obligations, acquisition/retention rights and version. Unknown/denied halts acquisition. No app automated terms acceptance or download. |
| 3 Acquire | After decision, authorized operator obtains permitted bytes once, in a private controlled staging area. Store original artifact only if retention permitted; SHA-256 of exact bytes, artifact URL, publisher release/observation/effective period, retrieval and rights snapshot. File name alone is not identity. |
| 4 Validate | Use ordinary reviewed import path planned #62; initially manual/staged CSV or workbook import, source schema identifier, row keys, original decimals/nulls/units, gas/GWP and matching method, quality, transformations, witness samples. Quarantine mismatch; no duplicate row or silent default. |
| 5 Approve/promote | Named independent reviewer/steward approves exact immutable row and method applicability plus rights. Tenant-private source remains tenant-scoped and invisible to other tenants. |
| 6 Select/compute | Calculation references dataset + release + immutable row, rights decision, activity/evidence and policy/boundary/method/GWP/conversion versions. Store original and normalized quantities, selection rationale and result. No live API on calculation path. |
| 7 Correct/retire | New file or corrected rows become separate candidate revision; same bytes idempotent; compare changes and impacted results. Prior releases immutable, blocked for new use where no longer permitted. Historical reproducibility subject to legal retention decision; flag conflict, never silently replace or erase. |

Candidate storage approach: public Git repository contains code, source metadata, schema and original synthetic fixtures only. Approved source bytes may go in existing authorized private storage if rights, security and capacity permit; normalized values in existing planned database, not a new database. Tenant-supplied sources are isolated. Report exports expose only allowed values/provenance. No separate data repository, cloud resource or scheduled scraper proposed. Confirm chosen storage and backup/retention with architecture and rights owners before production. Check actual cost and free-tier capacity; no expenditure authorization from this design.

## Candidate record example — invented, not source data

| Object | Example |
|---|---|
| Source | DEMO-GRID, synthetic fixture only |
| Release | DEMO-R1, observation 2025, toy value 0.42, no actual publisher bytes or digest |
| Factor | DEMO-F1/v1, grid electricity, kg CO2e/kWh, toy compatible gas basis |
| Run | RUN-A, 10,000 kWh 2025, pinned DEMO-R1/F1/v1, method M1, policy P1, boundary B1, 4.2 t |
| New-year | DEMO-R2/F2/v1, observation 2026 0.38, RUN-B 3.8 t, RUN-A unchanged |
| Correction | DEMO-R1-C/F1/v2, observation 2025 0.41, RUN-A2 = 4.1 t, difference −0.1 t only after approval; RUN-A retained |

## Acceptance examples (ACQ-T01–06)
- T01 Same permitted dataset and digest re-imported: no duplicate revision, original identity retained (GHG-15).
- T02 Same edition but changed bytes: quarantine separate revision, no overwrite (GHG-15).
- T03 New-year release cannot replace old-year factor automatically; unsupported date unresolved (GHG-13/14).
- T04 Correction after report approval: impacted-run review and new revision, original remains fixed, differences disclosed (GHG-15/17, RP-13/14).
- T05 Licence permits internal but not export: refuse raw export; retain only authorized attribution/result/evidence (GHG-15, RP-09/11).
- T06 Tenant A factor not available to tenant B; no common-catalogue promotion without separate permission and technical approval (DC-14/15, GHG-13).

No actual factor files were acquired; these are desk scenarios. Existing BR-EF-001–005/v1 and ER-01/v1 remain governing candidates. Next: record exact allowed artifact for one selected source, rights approval and steward decision before first controlled import. No commercial services or automated acquisition; preserve USD20 ceiling.
