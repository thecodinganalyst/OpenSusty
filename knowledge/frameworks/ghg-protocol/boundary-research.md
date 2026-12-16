# RES-03 — GHG inventory boundary source review v0.1

#95 / F05 / PB-04 / #59 / GAP-03. Retrieved 2026-12-17 SGT. Source-checked selected clauses only, not practitioner-approved rules. Global corporate inventories; local reporting programme requirements must be evaluated separately.

## Source and edition register
| ID | Publisher, edition and official link | Authority / applicability |
|---|---|---|
| SRC-GHGP-CS-2004 | WRI/WBCSD, [Corporate Standard, revised edition](https://ghgprotocol.org/sites/default/files/standards/ghg-protocol-revised.pdf), 2004, printed pages 7, 17–18, 25, 35–38, 63 | Published voluntary standard; programme adoption and dates separate; amended in 2013 and supplemented in 2015 |
| SRC-GHGP-CS-2013 | WRI/WBCSD, [gases and GWP amendment](https://ghgprotocol.org/sites/default/files/2022-12/Required%20gases%20and%20GWP%20values_0.pdf), Feb 2013 | Issued amendment; detailed gas/GWP method left to #97 |
| SRC-GHGP-LEASE-2004 | WRI/WBCSD, [Appendix F: leased assets](https://ghgprotocol.org/sites/default/files/2022-12/Categorizing%20GHG%20Emissions%20from%20Leased%20Assets.pdf), pp. 2–4, March 2004 listing | Supplemental guidance, historical lease classifications; review against actual contract and accounting treatment |
| SRC-GHGP-BASE-2004 | WRI/WBCSD, [base-year adjustments appendix](https://ghgprotocol.org/sites/default/files/2022-12/Base%20Year%20Adjustments.pdf), p. 2, March 2004 listing | Supplemental guidance; fixed base-year options |
| SRC-GHGP-S2-2015 | WRI/WBCSD, [Scope 2 Guidance](https://ghgprotocol.org/sites/default/files/GHG%20Protocol%20Scope%202%20Guidance.pdf), §5.1/5.1.1 | Issued 2015 amendment/guidance; lease evidence and purchased energy; detailed Scope 2 methods left to #98 |
| SRC-GHGP-UPDATE-20260729 | GHG Protocol [update process](https://ghgprotocol.org/ghg-protocol-corporate-suite-standards-and-guidance-update-process) and [29 July 2026 FAQ](https://ghgprotocol.org/blog/ghg-protocol-announces-key-standard-development-updates-faq-resource) | Proposed consolidated standard with ISO; projected consultation Q2 2027 and publication Q4 2028, not an issued accounting requirement |
| SRC-GHGP-TWG-20261124 | GHG Protocol [November 2026 meeting minutes](https://ghgprotocol.org/sites/default/files/2026-12/CS-Meeting12-Minutes-20261124.pdf), p. 3 items 2–7 | Draft deliberations including leases and recalculation; not a source of operative rules |

All access checked 2026-12-17. Effective edition for a particular inventory depends on its period, disclosed method, and applicable programme. No global statutory commencement assumed; supersession and transition for future revisions not yet known. Relevant [website terms](https://ghgprotocol.org/terms-use), including public/commercial-use restrictions; separate [permission channel](https://ghgprotocol.org/contact-us). Rights status restricted/unknown for embedding or distributing source material. No permission obtained; links and original concise research notes only. No standards documents, tables, figures, tools, or factors stored in repository.

## Source findings (source facts, not implementation)
| ID | Precise locator | Finding and qualification |
|---|---|---|
| BND-F01 | CS-2004 ch.3 pp.17–18 | Choose consistent consolidation: economic interest, financial control or operational control. Economic substance matters. |
| BND-F02 | CS-2004 ch.3 p.18 | Joint financial control uses equity allocation; operational authority differs from legal ownership. |
| BND-F03 | CS-2004 ch.4 p.25; S2-2015 §5.1 | Perimeter precedes scope classification; Scope 1 and 2 separate. Scope 3 obligations depend on programme and supplementary standard. |
| BND-F04 | LEASE-2004 pp.2–4; S2-2015 §5.1.1 | Lessee/lessor treatment depends on consolidation, contract classification and control; rebuttal of presumed control needs explanation. |
| BND-F05 | CS-2004 ch.1 p.7, ch.9 p.63 | Disclose justified exclusions; completeness remains an inventory principle. |
| BND-F06 | CS-2004 ch.5 pp.35–38 | A documented base-year policy governs significant structure, method/data changes and errors; organic activity changes do not themselves cause restatement. |
| BND-F07 | BASE-2004 p.2; CS-2004 ch.5 p.37 | Full-year recalculation recommended for comparable fixed-base inventories; alternatives require consistent policy. |
| BND-F08 | UPDATE-20260729; TWG-20261124 p.3 | Consolidated revision is still in development; retain edition migration controls. |

## Candidate rules (project design; not approved accounting advice)
| ID/version | Findings | Proposed product contract | Unresolved |
|---|---|---|---|
| BR-BND-001/v1 | F01/F02 | Record selected method per inventory; evidence and effective dates for economic interest and each control dimension; distinguish confirmed false from unknown | Method choice and joint-control assessments are reviewer decisions |
| BR-BND-002/v1 | F01/F02 | Allocate once by confirmed economic share, confirmed sole control or confirmed joint financial control treatment; prevent duplicate rollups | Complex ownership chains, cross-report reconciliation, joint arrangements |
| BR-BND-003/v1 | F03/F04/F05 | Register each site/source with scope, inclusion, exclusion reason or unresolved status; lease evidence and possible Scope 3 handoff | Accounting classification, ambiguous leases, evidence of exclusions and applicable programme obligations |
| BR-BND-004/v1 | F06/F07 | Keep separate original and restated snapshots; configurable approved significance policy; event/date and direction, cumulative impacts, reviewer and data coverage | No default threshold, proration or restatement without owner decision |
| BR-BND-005/v1 | F08 | Pin standards edition and approved method; never switch inventory automatically when draft or new edition appears | Standards migration and licensing review |

## Synthetic desk scenario matrix
All amounts hypothetical tCO2e (not emission factors); expected outputs are proposed planning checks, not executable or externally endorsed results. Compare with [GHG-02–04/17](../../../playbook/examples/ghg-acceptance.md). Canonical scenario IDs unchanged.

| Case | Given | Candidate outcome | Canonical mapping |
|---|---|---|---|
| BND-D01 | 20 t from operation, 30% documented economic interest | Equity allocation 6 t | GHG-02 |
| BND-D02 | Same asset; 30% interest and sole operational authority | Operational-control allocation 20 t | GHG-03 |
| BND-D03 | 20 t, 30% equity and documented joint financial control | Candidate 6 t under financial-control policy; confirm evidence | GHG-02/03 |
| BND-D04 | 60% legal holding, conflicting economic/control evidence | No final inclusion percentage | GHG-04 |
| BND-D05 | Fuel 3 t, bought power 5 t, lessee confirmed in operational perimeter | Scope 1 3 t, Scope 2 5 t; no duplicated allocation | GHG-03 |
| BND-D06 | Same lease, control ambiguous and missing contract | Unresolved perimeter/scope, not zero | GHG-04 |
| BND-D07 | Tenant excluded from Scope 1/2 after review; relevant value-chain activity exists | Queue applicable Scope 3 screen, do not discard activity | GHG-04/18 |
| BND-D08 | Site data missing, zero-emissions assertion | Reject equivalence of missing and zero; record data gap | GHG-04/14 |
| BND-D09 | Base year 500 t; acquisition contributes 80 t in base-year data; hypothetical approved policy treats change as significant | Candidate restated 580 t under approved full-year method; keep original 500 t | GHG-17 |
| BND-D10 | Same 500 t; 80 t growth from existing production only | No automatic baseline restatement | GHG-17 |
| BND-D11 | Approved data correction, cumulative impact significant under approved policy | Reopen affected approvals, regenerate restatement with evidence; preserve history | GHG-17 |
| BND-D12 | Proposed new edition or unapproved threshold selected | Block automatic migration or restatement | GHG-17 |

## Traceability, review and limitations
- Links: [PB-04 candidate boundary methodology](../../../playbook/04-reporting-boundaries/boundary-methodology.md), [gap register](../../../docs/discovery-gap-register.md), #95 / #59 / #91, F05 / GAP-03. GHG-14/18 are related downstream examples; scope of this research is boundaries, not factor or Scope 3 method approval.
- Desk-checked arithmetic: 20 × 0.30 = 6; 500 + 80 = 580. No production tests executed; no change to canonical counts.
- Open: practitioner/finance review of economic interest and financial/joint control, lease classification (including accounting treatment changes), programme-specific exclusions, significance policy incl. cumulative events, fixed/rolling base year and full-year timing. Complex consolidations, overlapping ownership structures, franchise and outsourced operations require more cases; full clause/appendix review and permission assessment still required. #91 review, GAP-03 and #59 implementation gates remain.
- Source checker: implementing assistant, 2026-12-17. No legal/rights/practitioner approval obtained. No automatic default method or universal significance threshold. Do not copy standards text, claim GHG Protocol endorsement, or assert compliance from this record.
