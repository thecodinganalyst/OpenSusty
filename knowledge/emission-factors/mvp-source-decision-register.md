# RES-04 MVP source decision register v1
2026-12-17 SGT. #96 / GAP-04 / #62. Supplements [source evaluation](source-evaluation.md) and [selection contract](../methodologies/emission-factor-management.md). No download, import, licence acceptance or production approval.

| Candidate | Evidence / intended use | Proposed steward disposition (pending) |
|---|---|---|
| EF-SRC-01 | [EMA dataset metadata](https://data.gov.sg/datasets/d_3de362b580b2dd2fd50cc1006d4edd4f/view), [data explorer](https://developers.data.gov.sg/datasets?agencies=energy+market+authority+%28ema%29&resultId=d_3de362b580b2dd2fd50cc1006d4edd4f): 2005–2020, updated 2024-06-06; 16 yearly records, four columns, separate CO2 operating/build margins and CH4 upstream factor | Candidate historical-only review; no use for 2026, no automatic all-gas or residual-mix substitution. Verify specific licence, exact artifact and row quality. |
| EF-SRC-02 | [EMA SES chapter 2](https://www.ema.gov.sg/resources/singapore-energy-statistics/chapter2), [dataset terms](https://www.ema.gov.sg/terms-of-use) | Priority for current local electricity review; confirm exact file licence, year, generation/consumption and gas basis, no market proxy unless approved. |
| EF-SRC-03 | SEFR rights evaluation in source register | Excluded unless written permission and contributor rights approved; do not acquire or store. |
| EF-SRC-04/05 | DESNZ/EPA evidence in source register | Candidate matching jurisdiction only; no generic Singapore fallback. |
| EF-SRC-06/07/08 | IPCC and NEA evidence in source register | Link-only; confirm scope and rights before any import. |

Singapore Open Data Licence v1.0 permits commercial and non-commercial reuse of covered datasets subject to attribution and restrictions, excludes unlicensed third-party rights, and includes indemnity/termination terms. It is not blanket permission for EMA website content or unrelated factor rows. Record explicit owner/steward decision on offline retention, hosted computation, display/export, redistribution, sublicense scope, attribution and retention after termination. No terms accepted on user's behalf.

## Approval checklist (BR-EF-001/v1 and BR-EF-002/v1)
- Exact authorized artifact URL, publisher edition, observed year(s), retrieval date, SHA-256, parser version and file notice.
- Row lineage, original units, gas and GWP, geographic/technical boundary, temporal completeness, permitted transformations and precision; independent witness checks.
- Decision for every intended use, named responsible reviewer, evidence and limitations. Unknown or denied -> no import/promotion. Rights gate precedes downloading.
- Approved method compatibility and source ranking; unresolved matches block final calculation.

No approved source exists yet. The next owner decision is whether to review and accept the relevant open-data terms for the exact historical artifact and separately verify the current SES file. Do not purchase or request permissions without authorization.
