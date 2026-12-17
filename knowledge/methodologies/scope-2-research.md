# RES-06 — Scope 2 methodology research v0.1

Review date 2026-12-17 (SGT). #98 / F12 / PB-07-S2 / #66 / GAP-03, GAP-08. Preliminary research; #93, #95 and #96 dependencies and #91 practitioner review remain gates. Distinguish 2015 published guidance and ongoing revision proposals. No production rule or factor is approved.

## Source register

| Source | Edition / clause / context | Evidence and rights |
|---|---|---|
| S2-SRC-01 | [GHG Protocol Scope 2 Guidance](https://ghgprotocol.org/scope-2-guidance), [2015 PDF](https://ghgprotocol.org/sites/default/files/standards/Scope%202%20Guidance_Final_Sept26.pdf), §§1.5.1, 5, 6.2–6.5 (Tables 6.1–6.3), 6.11–6.12, 7.1/7.4/7.5 (Table 7.1), Appendix A; international corporate inventories | Current published method at review; criteria apply to contractual instrument use and are distinct from a local legal reporting mandate. References and original paraphrases only; [GHG Protocol terms](https://ghgprotocol.org/terms-use) and publisher rights apply; no tables or factor data copied. |
| S2-SRC-02 | [2025–2026 consultation and October 2026 market-based method status update](https://ghgprotocol.org/blog/scope-2-market-based-method-update-2025-2026-public-consultation-current-status), 20 Oct 2025–31 Jan 2026 consultation; update 16 Oct 2026 | Ongoing deliberations include hourly matching, deliverability and incrementality, alternatives and transition dates still subject to revision. Not an issued replacement or effective rule. Source-specific rights as SRC-01. |
| S2-SRC-03 | [EMA Singapore Energy Statistics, Chapter 2](https://www.ema.gov.sg/resources/singapore-energy-statistics/chapter2), [technical notes](https://www.ema.gov.sg/resources/singapore-energy-statistics/technical-notes-glossary), September 2026 publication data / observations 2020–2025; Singapore national grid | Generation-weighted CO2 grid candidate only. Not automatically a CO2e/all-gas consumption factor or residual mix; imported power, generation/consumption boundary, exact period/units and gases need review. [EMA terms](https://www.ema.gov.sg/terms-of-use): separate dataset licence and site content restrictions; exact file permission required (RES-04). |
| S2-SRC-04 | [Corporate Standard](https://ghgprotocol.org/corporate-standard), revised 2004 ch 4, 6, 9; [2013 gases/GWP amendment](https://ghgprotocol.org/sites/default/files/standards_supporting/Required%20gases%20and%20GWP%20values.pdf), pp 1–2; international | Organizational and operational boundary, separate gross totals, approved gas coverage and GWP profile. Source-specific rights as SRC-01. |

Retrieved 2026-12-17; edition dates not statutory effective dates. Recheck publication/transition date at reporting approval; programme-specific requirements require RES-02. Do not assume market boundaries or instrument eligibility for Singapore. Factor selection/rights and data coverage require RES-04.

## Draft candidate rules

| Rule | Source / interpretation | Proposed software behaviour |
|---|---|---|
| S2-R01 | SRC-01 §§1.5.1, 5, 6.2–6.3 | Account purchased/acquired energy consumed within approved inventory boundary; gross imports, not net exports. Record separately all market jurisdictions and whether eligible market product/supplier information is available. If qualifying market-based data systems operate in any in-scope market, dual corporate totals; locations with no market data use permitted location-based proxy for market total. If no facility in eligible markets or instruments in those markets meet criteria, 2015 guidance §6.2 requires location-only; verify interpretation/applicability with practitioner. Failure of an individual instrument in a qualifying market does not switch off dual reporting; follow the documented fallback hierarchy. Unknown market status blocks final method decision. |
| S2-R02 | SRC-01 Table 6.2 / SRC-03 | Location-based: choose compatible direct-line source-specific factor when Table 6.1 permits; otherwise representative grid average for physical geography/period. More precise available region preferred, no contractual attribute subtraction. Reject wrong geography, period, energy/gas basis, avoided emissions, marginal/build margin or upstream/lifecycle factors. |
| S2-R03 | SRC-01 Table 6.3 and §§6.5, 6.11, 7.1 | Market-based: most precise qualifying contractual/energy attribute claim or supplier/product rate, then appropriate adjusted residual mix, then qualifying unadjusted grid average only if adjusted mix unavailable and documented. Not a preference for one commercial procurement model over another. Evaluate quality criteria and available data for each quantity; invalid instrument falls to documented permitted factor or unresolved, never presumed zero. No self-created residual mix. Record absence and double-count potential of grid proxy. |
| S2-R04 | SRC-01 Table 7.1 §§7.1/7.5 | Require evidence of all applicable quality criteria (see controls below), allocation and uniqueness. Track instrument quantity in canonical energy units, serial/registry identifier or equivalent attestation, owner, retirement/cancellation beneficiary, vintage, market, emission rate and version, facility/consumption allocation; prevent reallocation across facilities/periods and repeated import of same claim. Only attributed quantity changes market-based total. |
| S2-R05 | SRC-01 §5.6, §6.4/Table 6.1 | Distinguish own generation, third-party direct line, imported and exported energy. Self-consumed own generation with attributes retained/no sale is not ordinary Scope 2; reflect direct generation emissions in Scope 1 where applicable. If associated attributes sold, apply both relevant factor hierarchies to that consumed quantity, no zero claim; preserve Scope 1. Direct-line with attributes retained may use source-specific rate; sold attributes require hierarchy. Exports not subtracted from gross consumption. |
| S2-R06 | SRC-01 Appendix A | Purchased steam, heat and cooling are Scope 2 energy. Need appropriate delivered energy factor, distribution/generation and gas coverage; where applicable use both methods and contractual eligibility. Thermal efficiency or cooling COP calculation only with documented units, system boundary and generation allocation. Waste heat is not necessarily emission-free. Unvalidated thermal recipes remain unresolved; no electricity factor substitution. |
| S2-R07 | SRC-01 §§6.3/7.1/7.4 / SRC-04 | Meter and invoice evidence with month coverage, estimates separately marked; missing activity or no supported factor prevents completeness. Normalize kWh/MWh/GJ only within applicable energy dimension; no arbitrary gas or GWP transformations. Location and market methods separate, gross result per method, never summed; if reporting combined Scope 1+2 choose and disclose method(s) per reporting profile. Upstream fuel production and distribution losses evaluated in relevant Scope 3 category; offsets excluded from gross. Preserve versioned calculation provenance and history. |
| S2-R08 | SRC-02 | Version methods separately; optional future time interval, geography/deliverability, attribute and matching metadata may be captured only with approved design. Do not enable proposed hourly matching, revised quality or fallback rules until issued, reviewed and approved for reporting profile. |

### Market claim validation design (Table 7.1, source-based paraphrases)

1. Evidence directly links an emissions intensity to the energy represented.
2. The same generation attribute is exclusively claimed, not sold or represented twice.
3. A beneficiary-specific retirement or equivalent cancellation trail supports the claim.
4. Issuance and redemption timing align sufficiently with the consumption period under 2015 rules.
5. Applicable market membership is established for generation/consumption.
6. Supplier rate reflects delivered mix and customer-retired attributes; sold renewable attributes are not left in that supplier's attributed mix.
7. Direct purchases/on-site claims retain exclusive contractual attribute transfer; competing consumer/supplier claims are excluded.
8. A suitable adjustment for unclaimed power exists or the reporter declares its absence.

A checklist with evidence and reviewer outcome is proposed; unknown or failed applicable criteria cannot be treated as passing. Quality and completeness of supplier-specific data, actual market boundaries, timing rules, appropriate fallback and residual-mix availability require approval; do not invent Singapore certificate policy or accept a certificate merely because of its label.

## Synthetic acceptance extensions (not executed)

All emission values are invented. Cases extend canonical scenario coverage without changing canonical IDs/count.

| Case | Rule / canonical scenario | Input and expected |
|---|---|---|
| S2-T01 | R01/02 GHG-08 | 10 MWh = 10,000 kWh × 0.4 kgCO2e/kWh = 4 t location-based. |
| S2-T02 | R03/04 GHG-09 | Valid 6,000 kWh × 0.05 plus 4,000 × 0.5 kgCO2e/kWh = 2.3 t market-based, separate from 4 t. |
| S2-T03 | R04 GHG-10 | Claim 12,000 for eligible 10,000 kWh ⇒ flag excess; do not auto-allocate excess. Repeated serial or same underlying claim ⇒ reject duplicate. |
| S2-T04 | R03/04 GHG-09 | Missing beneficiary, invalid vintage or wrong market prevents attribute use. If all 10,000 kWh qualify for residual 0.5, compute 5 t market-based with invalid claim disclosed. |
| S2-T05 | R03 GHG-09/14 | No suitable residual mix and documented permitted grid proxy 0.4 gives 4 t market-based for 10,000 kWh; if proxy unavailable/unapproved ⇒ unresolved. Don't label grid proxy residual. |
| S2-T06 | R02/07 GHG-13 | Wrong region, build margin instead of generation average, CO2-only falsely treated as all-gas CO2e, MWh/kWh mismatch without conversion ⇒ reject; approved gas-limited result must disclose coverage. |
| S2-T07 | R05 GHG-08 | Grid imports 5,000 kWh; own power exports 2,000; consumption of imports 5,000 × 0.4 = 2 t, not 1.2 t. |
| S2-T08 | R05 GHG-09 | 1,000 kWh own solar self-consumed, associated instruments sold; both hierarchy results required for that energy, e.g. 0.4 t LB and 0.5 t MB if appropriate approved factors; not zero. |
| S2-T09 | R01 GHG-08/09 | Facility A in market with qualifying data, B in no-instrument market: market result includes B using permitted location proxy; unknown market classification blocks completeness. |
| S2-T10 | R06 GHG-13/14 | Purchased 100 GJ heat × compatible synthetic 10 kgCO2e/GJ = 1 t; absent thermal factor/source evidence ⇒ unresolved, not zero. |
| S2-T11 | R07 GHG-14/16 | Missing December meter or duplicate invoice ⇒ flag completeness/duplicate, no approved full-year total until resolved. |
| S2-T12 | R07 GHG-19 | Scope 1 2.7 t + 4 t LB = 6.7 t, or + 2.3 t MB = 5.0 t; do not sum both alternatives. |
| S2-T13 | R08 GHG-15/17 | Proposed revision does not mutate approved historical calculations; new effective method separately versioned and reviewed. |

## Review / downstream gates
[PB-07-S2](../../playbook/07-calculation-processing/scope-2.md), [GHG acceptance](../../playbook/examples/ghg-acceptance.md), #66 / #91, GAP-03/08. Candidate MVP: purchased grid electricity and dual reporting with validated, eligible data; thermal/direct-line, certificates and supplier data only where evidence and method approved. Still need practitioner/owner reporting-profile decision, market classification and instrument criteria, approved relevant grid/residual data and usage rights, thermal recipes, independently reproduced real-data validation and requirements/traceability reconciliation. No production approval, local compliance conclusion or closure; GAP-03/08 remain open, shared register coordination #92.
