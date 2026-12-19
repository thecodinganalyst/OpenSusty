# Singapore-first factor catalogue — product research decision v1

2026-12-19 SGT | Owner accepted the Singapore-first/hybrid catalogue direction on 2026-12-19. #96, #62, #95/#97/#98, #101, #91 and #102. F10/PB-07; GAP-04. **Research design, not production feature approval or blanket licence acceptance.** Extends [ACQ-01/v1](factor-acquisition-and-versioning-v1.md), [ER-01/v1](source-rights-review-v1.md), [BR-EF-001–005](../methodologies/emission-factor-management.md) without replacing their gates.

## Artifact-level intake queue (source metadata verified 2026-12-19)

| Candidate release | Official artifact pointer and edition | Rights evidence / disposition | Method boundary / next action |
|---|---|---|---|
| EF-SRC-01 / EMA historical 20240606 | [2005–2020 CSV](https://data.gov.sg/datasets/d_3de362b580b2dd2fd50cc1006d4edd4f/view) | [ODL v1.0](https://data.gov.sg/open-data-licence); exact historical file privately acquired under owner's express 2026-12-18 decision, evidence in [draft PR #128](https://github.com/thecodinganalyst/OpenSusty/pull/128). No blanket hosted/export grant decision. | Historical CO2 generation candidate only, no current year substitution. Steward and method gate. |
| EF-SRC-02 / EMA SES 2026 tabular | [Chapter 2](https://www.ema.gov.sg/resources/singapore-energy-statistics/chapter2), [tabular XLSX](https://www.ema.gov.sg/content/dam/corporate/resources/singapore-energy-statistics/excel/SES_tabular.xlsx.coredownload.xlsx), page updated 22 Oct 2026, data as at Sep 2026 | EMA [Terms](https://www.ema.gov.sg/terms-of-use), website §6; Dataset §§1–9, 12, 16, 18–20. Dataset grant explicitly allows commercial reuse **of datasets offered under it**; exact workbook coverage/exclusions not independently confirmed. No bytes downloaded. Mutable URL, pin bytes on authorized acquisition. | GEF observations 2020–2025; separately identify build margin and upstream CH4. Exact release/file/field rights and attribution remain unconfirmed; no enquiry per owner. No 2026 annual GEF established. |
| EF-SRC-02 / EMA SES 2026 tidy | [tidy download](https://www.ema.gov.sg/content/dam/corporate/resources/singapore-energy-statistics/excel/SES_tidy.xlsx.coredownload.xlsx), distinct artifact at same source | Same open question; no inference from tabular to tidy. Prefer tabular witness and tidy rows only if both permitted; no bytes. | Reconcile overlap for 2020 against historical release rather than overwrite; verify year, decimals, gas, units and any revision. |
| EF-SRC-03 / SEFR | [SBF launch](https://www.sbf.org.sg/newsroom/media/press-releases/detail/sbf-launches-singapore-emission-factors-registry-and-an-industry-led-resource-portal-to-accelerate-businesses-net-zero-transition) and [NetZeroHub](https://www.sbf.org.sg/what-we-do/sustainability-centric/net-zero-hub) | Existing [SEFR terms assessment](source-evaluation.md) identifies restrictions; published provider partnerships are not a general product licence. No account, scraping, copying, or paid API. | Strong local lead for all scopes; future provider permission would be required; owner declined enquiries for prototype, so defer. No commitment. |
| EF-SRC-04 / UK DESNZ 2026 June full | [Release](https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2026), [full XLSX](https://assets.publishing.service.gov.uk/media/6a29392bade52dc0882218a8/ghg-conversion-factors-2026-full-set.xlsx), 11 Jun 2026 | [GOV.UK general notice](https://www.gov.uk/help/terms-conditions), [OGL v3](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/), workbook-specific notices/third-party fields remain to verify; pending exact acquisition decision. | UK activities first; full set contains guidance/FAQs and source basis needed for validation. |
| EF-SRC-04 / UK DESNZ 2026 July flat | [revised flat XLSX](https://assets.publishing.service.gov.uk/media/6a6c9748862aaf18d9c62ac9/ghg-conversion-factors-2026-flat-format-revised.xlsx), 31 Jul 2026 | Distinct artifact; same conditional OGL evidence, file/row check and acquisition decision pending. | Corrects some erroneously zero WTT vehicle and hotel data to blank. Preserve null, verify against full edition, never silently replace. |
| EF-SRC-05 / US EPA Hub 2025 | [EPA Hub](https://www.epa.gov/climateleadership/ghg-emission-factors-hub), January 2025 | [EPA data licence](https://edg.epa.gov/EPA_Data_License.html); domestic public-domain evidence for EPA-produced material, not a blanket global/third-party rights grant. No acquisition decision. | US operations, regional eGRID, units and effective data year; supplementary where technically reviewed. |
| EF-SRC-06–08 | IPCC/NEA sources in [source register](source-evaluation.md) | Reference-only until specific permission and operative scope verified. | National inventory defaults and statutory facility rules are not interchangeable with corporate factors. |

No original bytes of any newly proposed artifact, digest, row count, exact GEF numeric precision or workbook notice verified during this review. Source download links resolved as metadata; binary unsupported in search. No claim that 2025 CO2 generation rate is all-gas CO2e, residual mix, or consumption intensity.

## Minimum useful catalogue acceptance matrix (SG-CAT/v1)

No count target: prioritize *activities* and missing coverage; a row can be offered only when rights, geography/year, method, units, gas and reviewer gates all pass. Initial Singapore reporting profile is corporate, not statutory compliance.

| Activity | Scope / method | Target source | If not eligible |
|---|---|---|---|
| Stationary diesel, petrol, natural gas, LPG, town gas | 1; combustion direct gas/CO2e; heat basis, oxidation, density as applicable | Singapore-specific published/permitted or tenant fuel specification with valid method; SEFR lead; NEA statutory reference not automatic default | Block final total or approved explicit proxy; no global factor by convenience |
| Mobile petrol/diesel | 1; vehicle/fuel combustion direct, actual litres preferred | Same local evidence; technology-specific gases and units | No upstream WTT mixed in Scope 1 |
| Refrigerants | 1; leak/mass balance by gas; GWP edition | Tenant equipment and service records; separately approved GWP source and method | Missing refrigerant type or charge/loss evidence unresolved; never use a fuel EF |
| Purchased electricity | 2 location-based | EMA GEF exact year; current 2025 candidate | No silent year carry-forward; no conversion of CO2-only to all-gas |
| Purchased electricity | 2 market-based | Tenant-specific instruments/supplier rates, residual mix or approved hierarchy under #98 | Missing eligibility or residual mix explicit; no zero by RECs alone |
| Purchased heat/steam/cooling | 2 where applicable | Supplier rate, reviewed allocation and boundary | Supported only with matching data and approved method |
| Travel, fuel upstream, waste, materials | 3 screening first | Local lead/appropriate approved DESNZ, EPA or supplier evidence | Record coverage, category-specific boundary, data gaps; not full engine |

## Distribution and operational contract SG-CAT-R01/v1

- Apache-2.0 covers OpenSusty code, not external datasets. Public core publishes importer, original documentation, synthetic fixtures and metadata only. Optional data pack separately approved for exact distribution audience, licence and source rows, notices, downstream rights and update mechanism. Do not package restricted data or relicense it as code.
- A hosted shared catalogue may contain only exact approved H (hosted calculation) and I (storage/normalization) scopes, plus distinct permitted result/display/export scope E. Tenant-private source must have tenant-level permission, isolation, non-discovery and no shared promotion. No private storage workaround where rights prohibit internal storage.
- Logical storage uses existing PostgreSQL: source -> immutable dataset release -> factor identity/revision -> rights decision (purpose and row scope) -> selection policy/version -> calculation reference. Original artifact retained only if permitted in existing controlled storage; digest, source URL, release/observation/validity/retrieval timestamps and source notices recorded. Store no raw secret/customer evidence in GitHub. No new service, API subscription, scheduler or provisioned resource.
- Import stages: manifest + owner rights -> permitted raw bytes -> checksum and parser -> row validation and exact original decimal/null/units -> reviewer -> promote. Missing rights, unknown exclusions, inappropriate basis, duplicate conflicting rows or absent year -> quarantine. User-provided CSV/XLSX import must enforce the same gates, tenant isolation, error feedback and no promotion by default. Actual implementation deferred to #62 per dependencies and UX-13.
- Output rights: attribution is conspicuous in factor detail, data-source inventory and report provenance when permitted; link applicable licence, publisher, exact release and retrieval date; do not imply endorsement. Export factor value/pack only when E/D individually allow it; otherwise apply permitted provenance/result rules or block release if required reporting evidence cannot be supplied lawfully. Track changes/termination, retention and audit conflict; no automatic deletion or retroactive edits.

## Missing period rule supplement SG-CAT-R02/v1 (candidate)

Default exact observation/activity interval, not publication year. The 2026 SES edition is not a 2026 factor. If the applicable approved reporting profile explicitly permits a proxy while newest year's value is unavailable, use a separately approved evidence-backed time proxy for otherwise compatible factor/geography/gas/boundary only, with source year, unsupported activity year, reason, uncertainty, reviewer, provisional flag and reconciliation obligation. Without that policy and approval, keep result unresolved. On publication, compare/assess affected runs and issue reviewed new revisions; approved historic reports remain immutable, corrections/restatements follow approved policy and disclosure rules. Never use a newer factor retroactively by default. No universal proxy approval.

## Supplemental original desk cases (SG-CAT-T01–06; not application tests)

| ID | Synthetic input | Expected |
|---|---|---|
| T01 | 2026 activity 100,000 kWh, mock approved 2025 CO2-only factor 0.400, no approved time-proxy rule | Unresolved; no automatic newest match (GHG-13/14/15). |
| T02 | Same activity and mock factor, explicit profile and reviewer permit provisional CO2 calculation | 40,000 kg CO2 = 40 t CO2; provisional with 2025 observation; not all-gas CO2e. |
| T03 | Mock 2026 compatible factor 0.390 later approved | New run 39 t CO2, −1 t / −2.5% compared with provisional result; review reconciliation, no silent overwrite (GHG-15/17). |
| T04 | Shared source allows hosted rate use, prohibits raw factor export and public packs | Block raw E/D; verify report-level evidence permission; no relicense or cross-tenant bypass. |
| T05 | Tenant A provides licensed diesel factor, B requests same row | B cannot discover/select/export; unresolved or reviewed separately eligible alternative. |
| T06 | Corrected July workbook missing WTT factor formerly zero | Null remains missing; no zero emissions; separate checksum/release, reopen impacted review (GHG-14/15). |

Arithmetic desk checks: 100000 × 0.400 / 1000 = 40; 100000 × 0.390 / 1000 = 39; (39−40)/40 = −2.5%. Source numbers are invented. Existing canonical scenario counts unchanged.

## Handoff and approval

#96: exact artifact authorization, acquisition/row/rights ledger; #62: importer, version pinning, tenant isolation, attribution and export tests; #95/#97/#98: boundary, method and period eligibility; #101: Scope 3 screening; #91: review by named independent practitioner and steward; #102/#128: reconcile real evidence and gaps only. No closure, no production approval, no application/UX changes. USD20 combined cloud ceiling, USD10 GCP evaluation threshold preserved.

## Owner scope update — prototype only (2026-12-19)

Do not prepare or send provider permission enquiries (EMA, SBF or others); no new agreements, account registrations, scraping, paid services or unresolved-rights downloads. Defer real-data production catalogue and potential commercialisation permissions, retaining evidence and all approvals. Use [original Meridian demonstration fixture](prototype-fixtures/README.md) for prototype design; no real factor data for public prototype, no licensing workaround. Production requirements remain open. Existing historical EMA permission does not expand beyond private evaluation.
