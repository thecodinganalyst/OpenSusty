# Framework-neutral climate evidence handoff — FE/v1

2026-12-20 SGT | RES-07 #99, RES-08 #100, #91/#102, F04/F06/F16, PB-03/05/09, GAP-02/06. Supplement [FR-R01/02](framework-rights-and-reuse-review-v1.md), [IFRS research](ifrs-s1-s2/partial-disclosure-research.md), [GRI research](gri/partial-disclosure-research.md). Original internal design worksheet, not a licensed standard mapping, runtime schema or regulatory conclusion.

## Source and licensing check

| Publisher source (reviewed 2026-12-20) | Finding / disposition |
|---|---|
| [IFRS sustainability licensing](https://www.ifrs.org/products-and-services/sustainability-products-and-services/ifrs-sustainability-licensing/) | Professional preparation/advice differs from supplying software that embeds IFRS IP, including AI uses. No permission obtained; no protected content/taxonomy in app, AI or exports. |
| [GRI software licensing](https://www.globalreporting.org/reporting-support/reporting-tools/get-your-software-tools-licensed/) | Publisher offers individually agreed licensing and verification. Not presumed free or covered by Apache-2.0. No enquiry or purchase. |
| [IFRS S2 amendment project](https://www.ifrs.org/projects/completed-projects/2025/amendments-to-disclosure-of-greenhouse-gas-emissions-s2/) | Dec 2025 amendments effective for annual periods commencing from 2027-01-01; early application possible. International applicability and local adoption separate. |
| [GRI 102 climate 2025](https://www.globalreporting.org/publications/documents/english/gri-102-climate-change-2025/), effective-date notice; [GRI 103 energy 2025](https://www.globalreporting.org/publications/documents/english/gri-103-energy-2025/) | Publication from 2027-01-01 is edition trigger, independently of fiscal-year start. Exact topic/sector and local applicability decisions remain open. |

Do not copy standards into this product or seek paid licences. Research pointers are not a deliverable disclosure catalogue. Generic evidence preparation is proposed, not a legal ruling that specific intended use is exempt.

## Generic handoff design FE-R01/v1 (candidate, not runtime)

Use existing canonical activity/metric records and reporting profile, not a second framework-specific data model. Provide tenant-owned generic values with lineage, independently approved method and evidence; fields below are design checklist, not schema migration. Keep technical completeness and standards fulfilment separate. No default zero, no hidden approximations.

| Evidence record | Minimum inspectable evidence | Internal research pointer (not software mapping) | Gap/trace |
|---|---|---|---|
| Inventory boundary | Entity and facility coverage, period, control/allocation version, exceptions, financial-boundary reconciliation | I-M02/05; G-M03–05 | RP-01/02; #59, GAP-03 |
| Gross direct metric | GHG_SCOPE1, quantity/unit, source/gas coverage, calculation version, factor and GWP revisions, separate biogenic data, reviewer | I-M03/04; G-M03 | GHG-01/05/07/15; DC-26; #65 |
| Purchased energy and separate indirect results | Original meter/invoice, activity unit, GHG_SCOPE2_LOCATION and separate market method result, profile and allocation, certificate evidence where applicable, gas coverage | I-M03/06; G-M04/08 | GHG-08/09/10/13/14; #66 |
| Value chain screening | Category disposition, rationale, evidence, unresolved/unsupported; only approved quantities if present | I-M07; G-M05 | GHG-18; #67; not inventory |
| Impact and financial evidence | Source/activity/issue, time horizon, affected parties or financial relevance as applicable, distinct assessment/reviewer, uncertainties | I-M01; G-M01/02 | MAT-01/02/06; #58 |
| Report revision | Reporting start/end, intended and actual publication date, prior snapshot, method/version, coverage, rights and review decision | I-M09; G-R01/08 | RP-06/12–14; #69; #94/#91 |

Every export row needs tenant authorization, evidence ownership, units, applicable boundary and methodology, persisted calculation revision and rights decision covering the actual export. No protected disclosure statements, machine-readable publisher content, clause labels embedded in product, brand marks, inferred compliance or prefilled official templates. Internal pointer links are research-only. Keep independently reviewed disclosure applicability and licensed mapping outside generic completeness. Reuse metric only where definition, gas, interval and boundary match; preserve previous published snapshots.

## Original synthetic handoff cases FE-T01–06

All values fictional from existing PRAC/v1 examples; use only for research. No source values, no actual customer data. Distinct statuses: present-unreviewed, reviewed-partial, accepted-for-purpose, unresolved, not-applicable-with-evidence. User-supplied requirements and publication rights require separate review.

| Case | Input | Expected |
|---|---|---|
| FE-T01 | Compatible toy 3.74 t direct, 8.1 t location, 6.19 t market; all otherwise approved in toy scenario | Two distinct combined alternatives 11.84/9.93 t, never sum methods; no framework completeness. |
| FE-T02 | Direct 3.74 t; missing electricity activity/factors and market status | Both combined results unresolved; direct subtotal retained, no zero fill or annual claim. |
| FE-T03 | Evidenced zero direct and zero location with all relevant sources covered for toy boundary; market unknown | Location total zero, market unresolved. Actual zero distinct from unknown. |
| FE-T04 | 2026-07-01 annual start, 2027-08-01 intended publication, no early adoption | IFRS 2025 amendment not triggered by publication alone; GRI 102/103 publication transition candidate; local and voluntary profile fact still separate. |
| FE-T05 | All nominal metric values present but gas basis CO2-only, required GWP and boundary unavailable | Partial evidence, no all-gas total or disclosure fulfilment claim; return gaps. |
| FE-T06 | Customer requests IFRS/GRI branded template, taxonomy and automatic clause completion based on toy evidence | No product/export until exact scope and rights cleared; generic own evidence only if permitted. |

Author desk checks executed for FE-T01–03 using null-propagating addition, rounded fictional values to two decimal places; 3/3 passed. FE-T04–06 are qualitative review cases only, not runtime tests. Canonical acceptance IDs/counts unchanged. No independent reviewer sign-off.

## Remaining decisions

#99/#100: exact licensed clauses, editions, disaggregation, permitted distribution and legal applicability; #91: independently determine boundary, methods, reporting and materiality interpretation; #96/#98: qualified factors and method; #94: operative Singapore legal profile; #102: reconcile evidence, rights and gaps without closing dependencies. No offer to procure licence or contact publisher. Prototype remains synthetic; production and UX release gates unchanged.
