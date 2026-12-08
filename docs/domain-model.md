# Conceptual domain model
Status: Draft; not a database schema.

- Organisation contains reporting entities and facilities.
- Reporting cycle references a period, boundary version and framework applicability decisions.
- Framework version contains disclosure requirements; requirements map many-to-many to metric definitions and narrative requirements.
- Data request assigns a requirement or metric to a contributor for a cycle and entity.
- Activity record captures quantity, unit, period, source, quality status and evidence.
- Emission factor version captures source, geography, units, effective period, methodology and license.
- Calculation run references immutable input revisions, factor versions and method version; produces metric results.
- Review decision references a specific record or result revision.
- Disclosure draft maps approved results and narratives to requirements; report snapshot freezes the published version.

## Invariants
Tenant isolation; explicit units and periods; no silent zero for missing values; versioned source references; audit trail; approval invalidation on changes; distinguish actual, estimated and unavailable data.

## Open questions
Consolidation rules, facility hierarchy, evidence retention, factor selection precedence, restatement policy, roles and access boundaries. Validate through the playbook before choosing a persistence design.
