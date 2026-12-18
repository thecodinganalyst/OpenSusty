# RES-04 — artifact rights and steward decision worksheet v1

Reviewed 2026-12-18 SGT | #96, #62, GAP-04, F10/PB-07 | candidate, not a legal opinion, acceptance of terms, data ingestion approval or method approval. Complements [source evaluation](source-evaluation.md), [MVP source register](mvp-source-decision-register.md) and [factor controls](../methodologies/emission-factor-management.md). No source bytes, factor values, accounts or downloads collected.

## Release-specific review

Rights labels: C = conditional grant evidenced at dataset level, U = grant or applicable artifact evidence incomplete, X = restricted absent permission. None is approved. I = internal archival/normalization, H = hosted calculations, E = tenant display/export of factors, D = distribution in public/offline release. Grant scope is an evidence finding, not permission accepted on behalf of the owner.

| Source / artifact identifier | Evidence, vintage and geography | I / H / E / D | Required next evidence and decision |
|---|---|---|---|
| EF-SRC-01 / EMA historical CSV, dataset d_3de362b580b2dd2fd50cc1006d4edd4f, updated 2024-06-06 | [Dataset metadata](https://data.gov.sg/datasets/d_3de362b580b2dd2fd50cc1006d4edd4f/view), 16 yearly observations 2005–2020; [Open Data Licence v1.0](https://data.gov.sg/open-data-licence), grant, limitations, attribution, indemnity and termination sections. Separate kWh-based CO2 operating/build measures and CH4 upstream measure. | C/C/C/C (subject to scope and exclusions; no downstream sublicence rights) | Owner reviews licence, indemnity and attribution; steward verifies file notice, byte hash, field and row validation, historic eligibility. D separately approved; do not apply project code licence to data. |
| EF-SRC-02 / SES Chapter 2 tabular and tidy downloads, edition data as at Sep 2026 | [EMA Chapter 2](https://www.ema.gov.sg/resources/singapore-energy-statistics/chapter2), updated 2026-10-22; 2020–2025 emission observations, public download section. [EMA terms](https://www.ema.gov.sg/terms-of-use), website §6 distinct from dataset §§1–9, 12, 16, 18–20. GEF refers to net electricity generation CO2; BM and upstream CH4 have distinct purpose. | U/U/U/U | Determine whether each download is offered under dataset licence vs website restrictions; confirm file-specific notices, attribution, exclusions and exact file identity before acquisition. No 2026 observation, residual mix, all-gas or consumption basis inferred. |
| EF-SRC-03 / SEFR dynamic | [Existing source review](source-evaluation.md) records restrictive registry terms, contributor rights and permission issues; no new access attempted. | X/X/X/X | Written rights from SBF and contributors for exact intended use; default excluded. No registration or extraction. |
| EF-SRC-04 / UK DESNZ June full workbook vs July corrected automatic-processing workbook, 2026 | [Release page](https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2026), 2026-06-11 and 2026-07-31; [OGL v3](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/), grant, attribution and exemptions; UK operational applicability. | U/U/U/U at file level; conditional general OGL evidence | Confirm workbook notice and third-party exclusions; pin each release separately. July revision corrects erroneous zero placeholders to missing; never silently overwrite June file or convert missing to zero. Review gas/GWP, fuel and jurisdiction. |
| EF-SRC-05 / US EPA Hub January 2025 | [Hub](https://www.epa.gov/climateleadership/ghg-emission-factors-hub), [EPA data licence](https://edg.epa.gov/EPA_Data_License.html): domestic public domain generally for EPA-produced content, not blanket global third-party clearance. US region/units and source year matter. | U/U/U/U | Confirm work-specific metadata, publisher vs underlying rights, international rights, electricity region/gas coverage. |
| EF-SRC-06/07 / IPCC guidelines, refinement and EFDB | [IPCC copyright](https://www.ipcc.ch/copyright/); source register versions and specific underlying sources apply. | U/U/U/U | Reference only; establish exact grant, use and corporate relevance before import. |
| EF-SRC-08 / NEA facility guidance | [NEA terms](https://www.nea.gov.sg/corporate-functions/terms-of-use); source register identifies programme scope, not general factor grant. | X/X/X/X for default product reuse | Verify specific permission and operative edition for relevant facility. |

## Candidate decision contract ER-01/v1

Keep **rights disposition** separate from **technical suitability** and **approval**. Each source release has: immutable candidate ID; official landing and artifact URL; publication/version and observation interval; source/field rights notice and access date; reviewer decision for each I/H/E/D (allowed with obligations / denied / unresolved / not requested); attribution wording, downstream restrictions, retention/termination decision; named steward and rights reviewer; decision version/date and evidence pointer. Until authorized all uses remain blocked, including historical files. After permission to acquire, record exact downloaded SHA-256 and bytes, parser version, raw row key, normalized value/unit, gas basis / GWP revision, geography, technology, applicability interval, uncertainty/quality and reviewer. Never infer that a file-level grant resolves excluded row rights.

Approval order: rights and acquisition scope -> permitted acquisition -> checksum/schema/row validation -> method relevance -> steward/practitioner approval -> promotion. Any change in terms or source content triggers review; retain immutable historical results and evidence only to extent lawful. Export references/provenance rather than raw rows when E/D not approved. Do not grant downstream sublicences by default. If legal retention and audit requirements conflict, escalate rather than erase history automatically.

## Synthetic eligibility checks (desk only)

| Case | Conditions | Expected / trace |
|---|---|---|
| ER-T01 | Historical EMA metadata, 2018 Singapore activity, rights owner pending | Candidate matching interval; still block acquisition and production; EF-F01/07, GHG-13/15. |
| ER-T02 | 2026 activity, historical CSV; current SES metadata but missing 2026 row | No automatic carry-forward; unknown coverage; GHG-13/14. |
| ER-T03 | Current SES CO2 generation factor; proposed all-gas or residual mix | Reject incompatible interpretation even if rights approved; GHG-08/09/13. |
| ER-T04 | UK July revision blank formerly zero | Preserve missing; separate artifact/revision; GHG-14/15. |
| ER-T05 | Rights allow H but not E/D; tenant requests bulk factor export | Block raw export, retain approved calculation provenance subject to licence; GHG-15. |
| ER-T06 | Source notice changed or third-party field uncertain | Freeze new promotion, reopen rights review; historical retention separately adjudicated; GHG-15/17. |

## Owner decisions (not yet accepted)
1. Accept or decline dataset-specific open-data terms and acquisition for historical EMA; separate SES artifact evidence check.
2. Decide whether distribution of factor rows is necessary at all; recommended code-only public release, separate legally governed data acquisition and tenant export.
3. Decide whether to seek SEFR permission later; zero-cost scope excludes purchases/outreach. Do not accept terms or create accounts automatically.
4. Assign rights reviewer/steward, approve technical profiles and representative real data with #91. #96 remains open; GAP-04 remains open. No production integration authorized. 
