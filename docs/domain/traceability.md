# Domain design traceability and walkthrough
Draft desk review, not executable verification.
| Feature | Contexts | Key roots / invariants |
|---|---|---|
| F01 | IAM | Tenant/Membership; INV-01 |
| F02–F05 | ORG/SET | Organisation/Cycle/Assessment/Boundary; INV-04/09/12 |
| F06 | KNW | FrameworkEdition/Definition/Mapping; INV-03/09 |
| F07–F09 | COL | Request/Activity/Evidence/Import; INV-02/06/10/11 |
| F10–F13 | CAR/SET | FactorRelease/Run/Boundary; INV-03/04/05/09 |
| F14–F15 | GOV/all | Finding/Review/Audit; INV-01/07 |
| F16–F18 | DIS | DisclosureDraft/Report; INV-08/09/13 |
| F19 | IMP/SET | ImprovementAction/Cycle; INV-11 |
| F20–F21 | CAR/SET/DIS | deferred extensions; existing invariants retained |
See [scenario traceability](../requirements-traceability.md) for 86 specifications. Design walkthrough: Meridian tenant -> organisation -> FY2026 cycle -> unresolved applicability and separate screening lenses -> approved operational-control boundary -> requests -> 11 electricity months (missing December) -> partial run -> December revision -> approved 11,000 kWh and 1,000 L diesel -> synthetic 4.4 + 2.7 = 7.1 t location-based -> approved report snapshot with limitations -> corrected December 1,100 kWh -> new run 7.14 t -> reviewed correction if required -> next cycle proposal. Market-method applicability and source completeness must be confirmed; no full compliance claim.
Negative walkthrough: unauthorized evidence access denied; duplicate request key returns existing request; stale approval denied; delayed invalidation cannot permit stale release; factor release does not mutate historical run; original report preserved.
Open decisions: tenancy/organisation cardinality, entity/facility relationship model, factor precedence, retention/residency, review segregation, transaction isolation, event delivery, schema/API, stack and deployment. Link to [gap register](../discovery-gap-register.md). Practitioner review and exact scenario-to-test paths pending. Design review follows engineering playbook; no runtime checks executed.
