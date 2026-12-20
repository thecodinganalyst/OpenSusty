# Emission factor research

RES-04 (#96), F10 (#62), GAP-04. One historical EMA dataset has been privately acquired for evaluation only; see [draft PR #128](https://github.com/thecodinganalyst/OpenSusty/pull/128). No production factor is authorized. See [source evaluation v0.1](source-evaluation.md), [candidate versioning/selection contract](../methodologies/emission-factor-management.md), and [synthetic desk cases](selection-cases.md). Source-check evidence only; data steward, licensing and practitioner decisions remain pending.

## Source register template
| Dataset/release ID | Publisher, title, edition, release date, source URL, retrieved | Geography, activity/unit, gas/GWP basis, validity | License URL, use/redistribution decision | Status/reviewer |
|---|---|---|---|---|
| See EF-SRC-01–08 in [source evaluation](source-evaluation.md) | Eight candidate source records | Source-specific applicability and vintage | Conditional, restricted or unknown; blocked pending intended-use approval | Source-checked metadata; approval pending |

## Versioning and use
Record immutable dataset releases, source provenance, source and normalized units, transformations, geography, effective dates, quality limitations, factor ID/version, gas basis and approval. A candidate selection rule must state compatibility, precedence, deterministic tie handling and unknown/unsupported cases. Never silently change historical calculations or use current-year factors for old periods without the approved method. Pin source release and calculation inputs; retain prior versions and rationale.

Rights are separate for internal use, ingestion, redistribution, commercial use and public publication; verify exact terms and obtain required decisions. Apache 2.0 on OpenSusty does not grant third-party rights. Track licensing, provenance and reviewer evidence using the [record template](../templates/research-record.md); unknown permission blocks import/publication. Synthetic examples remain clearly labelled.

## Research handoff
- [Artifact rights worksheet](source-rights-review-v1.md)
- [Singapore Scope 1 source shortlist](singapore-scope-1-source-shortlist-v1.md)
- [Acquisition and versioning design](factor-acquisition-and-versioning-v1.md)
- [Singapore-first catalogue decision and intake queue](singapore-first-catalogue-v1.md) (SG-CAT/v1; specific current-file rights and steward approval pending)
- [Original synthetic Meridian demo fixture v1](prototype-fixtures/README.md) — prototype-only; owner declined external enquiries; unresolved third-party data deferred.

- [Open-factor offline evaluation intake v1](open-factor-evaluation-intake-v1.md) — exact EMA 2026 and UK 2026 original file hashes, private staging validation, rights and eligibility boundaries.

- [Supplementary source intake and method mapping v1](supplementary-source-mapping-v1.md) — actual private NZ 2026.2 intake and validation, Australian/US lead dispositions, Singapore-first candidate mapping.

- [Singapore activity coverage and gap register v1](singapore-activity-coverage-v1.md) — local primary-source boundaries, 12 prioritized activity/method rows, candidate validation and outstanding evidence.

- [EMA series reconciliation and practitioner decision supplement v1](ema-series-reconciliation-v1.md) — historical CDM vs current grid evidence, candidate version/selection controls, six synthetic checks and outstanding reviews.
