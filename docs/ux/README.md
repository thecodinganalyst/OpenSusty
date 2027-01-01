# OpenSusty UX/UI workstream

Status: initial discovery accepted by owner; design hypotheses remain subject to usability validation, 2026-12-17. Goal: an independently navigable, mock-data MVP prototype that a first-time sustainability reporter and the other authorised roles can use to walk through a reporting cycle. No production deployment or real data required. Public static prototype hosting only is explicitly approved; use GitHub Pages without modifying the personal site or production website.

## Source of truth

- [Persona and requirements review (UX-01)](discovery-baseline.md)
- [Product vision](../product-vision.md), [MVP](../mvp-scope.md), [business walkthrough](../business-walkthrough.md), [feature catalogue](../feature-catalogue.md), [traceability](../requirements-traceability.md), [domain model](../domain-model.md), [IAM](../iam/README.md).
- [Business playbook](../../playbook/README.md), [engineering UX process](../../engineering/playbook/ux-design.md), [prototype architecture](../../prototype/README.md).
- The canonical discovery gap register remains [here](../discovery-gap-register.md); PR #92 owns its current update. UX questions belong here until reconciled.

## Dependency-aware backlog

| Design ID | GitHub | Scope | Prerequisites |
|---|---|---|---|
| UX-01 | [#109](https://github.com/thecodinganalyst/OpenSusty/issues/109) | Review personas, journeys and discovery gaps | Discovery baseline |
| UX-02 | [#110](https://github.com/thecodinganalyst/OpenSusty/issues/110) | Map role-specific user journeys | UX-01 |
| UX-03 | [#111](https://github.com/thecodinganalyst/OpenSusty/issues/111) | Define information architecture and navigation | UX-02 |
| UX-04 | [#112](https://github.com/thecodinganalyst/OpenSusty/issues/112) | Define visual design system and accessible component guidelines | UX-03 |
| UX-05 | [#113](https://github.com/thecodinganalyst/OpenSusty/issues/113) | Design authentication and guided organisation onboarding | UX-03, UX-04 |
| UX-06 | [#114](https://github.com/thecodinganalyst/OpenSusty/issues/114) | Design dashboard, reporting plan and boundaries | UX-03, UX-04, UX-05 |
| UX-07 | [#115](https://github.com/thecodinganalyst/OpenSusty/issues/115) | Design data collection and evidence management | UX-03, UX-04, UX-06 |
| UX-08 | [#116](https://github.com/thecodinganalyst/OpenSusty/issues/116) | Design emissions and factor interfaces | UX-03, UX-04, UX-06, UX-07 |
| UX-09 | [#117](https://github.com/thecodinganalyst/OpenSusty/issues/117) | Design review, approval and audit interfaces | UX-03, UX-04, UX-07, UX-08 |
| UX-10 | [#118](https://github.com/thecodinganalyst/OpenSusty/issues/118) | Design disclosure, publishing and correction interfaces | UX-03, UX-04, UX-09 |
| UX-11 | [#119](https://github.com/thecodinganalyst/OpenSusty/issues/119) | Design administration and IAM interfaces | UX-03, UX-04 |
| UX-12 | [#120](https://github.com/thecodinganalyst/OpenSusty/issues/120) | Build independent interactive React MVP prototype | UX-05, UX-06, UX-07, UX-08, UX-09, UX-10, UX-11 |
| UX-13 | [#121](https://github.com/thecodinganalyst/OpenSusty/issues/121) | Validate usability and reconcile requirements | UX-12 |

Issues track completion independently of usability acceptance. UX-04: [visual design system and accessible components](design-system/README.md). UX-05: [sign-in, invitation and guided organisation setup](screens/ux-05-onboarding.md). UX-06: [dashboard and reporting plan](screens/ux-06-reporting-plan.md). UX-07: [data collection and evidence](screens/ux-07-data-collection.md). UX-08: [emissions and factor interfaces](screens/ux-08-emissions.md). UX-09: [review, approval and evidence lineage](screens/ux-09-review-approval-audit.md). UX-10: [disclosure, release and correction](screens/ux-10-disclosures.md). Preliminary work may be reviewed without implying dependencies or external validation are complete. Use focused design PRs and update this index as deliverables appear. UX-02/03 artefacts: [role journeys](journeys/role-journeys.md) and [screen catalogue](information-architecture/navigation.md). Deliver an independently hosted preview incrementally: initial shell and role switching alongside UX-03/04, screen iterations UX-05–11, then UX-12 integrates accepted screens; UX-13 records usability and owner decision before resuming new feature work. Research #3/#93–102 continues independently, #90/#91 remain external validation. Website #79–84 is separate.

## Deliverable convention

Each screen specification records ID, F/PB/scenario mappings, persona/task, route/context, allowed actions, data and evidence, states/edge cases, wireframe, keyboard/responsive requirements, mock fixture and test plan. Proposed directories: journeys/, information-architecture/, design-system/, screens/; create when needed. No empty placeholder directories.

[UX-11 administration](screens/ux-11-administration.md) and [UX-12 integration traceability](prototype-integration.md) describe the synthetic access, lifecycle and entry-point checks. UX-13 [owner baseline acceptance and resumption](validation/baseline-acceptance-2027-01-01.md) recorded 2027-01-01 SGT; independent target-user #90 and practitioner #91 remain open.
