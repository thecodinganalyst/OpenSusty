# MVP feature catalogue
Draft baseline; feature IDs stable. P0 release gate; P1 planned MVP after core slice; P2 deferred. Conditional features must expose unsupported cases.

| ID | Feature | Priority | Playbook | Acceptance family |
|---|---|---|---|---|
| F01 | Tenant provisioning, membership, role and evidence isolation | P0 | PB-06/08 | DC-14/15/17, RP-11 |
| F02 | Guided organisation profile and reporting cycle | P0 | PB-01 | onboarding |
| F03 | Versioned Singapore applicability, human review | P0 | PB-02 | onboarding |
| F04 | Basic materiality screening and gap register | P0 | PB-03 | MAT-01–06 |
| F05 | Entity/site/source inventory and boundary versions | P0 | PB-04 | GHG-02–04/17 |
| F06 | Versioned activity/metric definitions and disclosure mapping | P0 | PB-05 | DC-26, RP-05 |
| F07 | Request generation, manual submission, coverage dashboard | P0 | PB-06 | DC-01–08/20–22 |
| F08 | Private evidence upload and access controls | P0 | PB-06 | DC-13/14 |
| F09 | Spreadsheet staging, preview, atomic import | P1 | PB-06 | DC-09–12 |
| F10 | Approved factor catalogue, import and version selection | P0 | PB-07 | GHG-13/15 |
| F11 | Scope 1 fuel and refrigerant calculation | P0 | PB-07 | GHG-01–07 |
| F12 | Scope 2 location and applicable market-based methods | P0 | PB-07 | GHG-08–10/19 |
| F13 | Scope 3 category screening; no full calculation | P0 | PB-07 | GHG-18 |
| F14 | Quality findings and review/approval | P0 | PB-08 | DC-15–19, GHG-14/16 |
| F15 | Audit lineage and evidence index | P0 | PB-08 | DC-25 |
| F16 | Disclosure coverage, narrative and appendix preview | P0 | PB-09 | RP-01–09 |
| F17 | PDF/CSV export, release and immutable snapshots | P0 | PB-09 | RP-10–15/20 |
| F18 | Correction/restatement workflow | P0 | PB-09 | DC-24, RP-13/14 |
| F19 | Improvement actions and next cycle | P1 | PB-10 | RP-16–19 |
| F20 | Full Scope 3 calculation | P2 | PB-07 | GHG-11/12 |
| F21 | Full materiality, GRI/ISSB report, tagging and AI assistant | P2 | PB-03/09 | future |

Process emissions and non-electric purchased energy are conditional method coverage under F11/F12; unsupported sources block complete inventory claims. Reminders under F07 are P1; manual assignment and overdue indicators P0. Cross-cutting tenant authorization, provenance, revision integrity and accessibility apply throughout.

F01 extension (proposed ADR-0016): P0 core IAM and scoped authorization; P1 enterprise OIDC federation, SCIM Users/Groups, group mappings and provisioning audit; P2 access certification. See [IAM design](iam/README.md).

F01 multi-provider refinement: P0 schema supports multiple independent authentication/provisioning connections; P1 multi-provider configuration and source-specific reconciliation. Entity/facility-scoped authorization applies to all relevant features.
