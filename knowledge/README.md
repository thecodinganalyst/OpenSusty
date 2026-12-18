# OpenSusty ESG knowledge base

Research track: #3 / RES-01 (#93). MVP scope: Singapore applicability, Scope 1/2 inventory, Scope 3 screening and partial climate appendix. Not legal advice, independent assurance or a complete GRI/ISSB report.

## Navigate
- [Frameworks](frameworks/README.md): authoritative source research (ACRA, SGX, GHG Protocol, IFRS S1/S2, GRI).
- [Methodologies](methodologies/README.md): calculation and screening research.
- [Emission factors](emission-factors/README.md): dataset register, licensing, provenance and version selection.
- [Rules](rules/README.md): reusable candidate business rules; no executable rules in this repository area.
- [Validation](validation/README.md): examples, research traceability and review evidence.
- [Research record template](templates/research-record.md) and [rule template](templates/rule.md).

## Research workflow
1. Identify primary authoritative source and applicable edition; record retrieval and legal/standards effective dates independently.
2. Paraphrase only relevant facts in a source record; cite exact clause, table, section or page. Capture rights and limitations; official access is not a redistribution license.
3. Identify candidate rules with stable IDs and source references. Record inputs, predicates, outcomes, unknowns, exceptions, examples and negative paths.
4. Map candidate rules to playbook stages, feature and scenario IDs, implementation issues and existing discovery gaps; identify unsupported scope. Do not copy requirements into conflicting documents; propose updates in the relevant PR.
5. Record reviewed evidence and decisions; separate source verification from approval of interpretation, method, factor use and production implementation. Approve only through existing authority and release gates.
6. Recheck sources when editions, terms or effective dates change. Preserve old records, candidate rule versions, calculation references and decision history. Publish a new revision, not a silent rewrite.

See [business playbook](../playbook/README.md), [feature catalogue](../docs/feature-catalogue.md), [requirements traceability](../docs/requirements-traceability.md), [gap register](../docs/discovery-gap-register.md), [engineering gates](../engineering/playbook/definition-of-done.md). #91 tracks practitioner review. A merged research document does not authorize deployment.

## Backlog
See the [research roadmap](research-roadmap.md), [RES-03–06 dependency and worked-case review](validation/res-03-06-dependency-review.md), and [factor source decision register](emission-factors/mvp-source-decision-register.md) for current research handoffs and outstanding decisions. These supplements do not change canonical gap status.
| Research | Issue | Scope |
|---|---|---|
| RES-01 | #93 | structure and templates |
| RES-02 | #94 | ACRA/SGX |
| RES-03 | #95 | organisational/operational boundaries |
| RES-04 | #96 | factors and licensing |
| RES-05 | #97 | Scope 1 |
| RES-06 | #98 | Scope 2 |
| RES-07 | #99 | IFRS S1/S2 partial mappings |
| RES-08 | #100 | GRI partial mappings |
| RES-09 | #101 | Scope 3 screening |
| RES-10 | #102 | consistency and traceability |

Use normal focused PRs; no separate orchestration or runtime loader.
