# Discovery gap register
Validation gaps remain open unless individually resolved with evidence. Baseline acceptance updated 2026-12-15. Suggested owners are roles, not assigned individuals.

| ID | Gap | Owner | Gate / mitigation |
|---|---|---|---|
| GAP-01 | Singapore primary rules, exemptions, listing edge cases and effective dates | Legal/sustainability | Before production applicability; unresolved/manual review |
| GAP-02 | GRI/ISSB edition-specific clauses, transitions and mapping | Sustainability | Before framework claims; partial appendix only |
| GAP-03 | GHG Protocol methodology clauses and current guidance | GHG practitioner | Before production calculations |
| GAP-04 | Dataset release, license, redistribution and factor quality | Data steward | Before import/publish |
| GAP-05 | Practitioner and non-expert walkthrough | Product/sustainability | Before MVP release |
| GAP-06 | Full impact/financial materiality methodology | Sustainability | P2; screening only |
| GAP-07 | Scope 3 category-specific methods | GHG practitioner | P2; screening only |
| GAP-08 | Process emissions, purchased heat/steam/cooling, market-method edge cases | GHG practitioner | Confirm MVP coverage; visible unsupported gaps |
| GAP-09 | Tenant model, roles, evidence retention, residency, threat model | Architecture/security | Before foundation implementation |
| GAP-10 | Approval segregation exceptions and correction significance | Governance | Before workflow release |
| GAP-11 | Reporting template accessibility, confidentiality, rounding | Product/security | Before export release |
| GAP-12 | Target market, industry, company size and success measures | Product | Validate with users before release |
| GAP-13 | Automated scenario coverage and exact traceability | Engineering | Before release; expand during design |
| GAP-14 | Infrastructure, technology, operating cost and deployment | Architecture | ADR before implementation |

Track status, evidence, decision, owner, due gate and affected features; close only with reviewed evidence. No blanket compliance claim. Initial definition baselines #1, #2, #4 and #5 accepted by product owner on 2026-12-15; external validation is not complete. Issue #3 remains open for MVP standards verification.

## Follow-up ownership and traceability

| Gaps | Tracking issues |
|---|---|
| GAP-01–03 | #3; implementation #57, #60, #65, #66; practitioner review #91 |
| GAP-04 | #62 |
| GAP-05 | #90 (non-expert), #91 (practitioner) |
| GAP-06–07 | #58, #61 for screening; full methodologies deferred |
| GAP-08 | #65, #66, #91 |
| GAP-09 | #53–55, #64; verify remaining security and retention decisions |
| GAP-10 | #67, #71, #91 |
| GAP-11 | #70 |
| GAP-12 | #90 |
| GAP-13 | Applicable feature implementation issues; retain release gate |
| GAP-14 | #76 and architecture ADRs; verify evidence before closure |

These mappings do not resolve any gap or waive existing gates. Deferred full methodologies require separate tracking before implementation.
