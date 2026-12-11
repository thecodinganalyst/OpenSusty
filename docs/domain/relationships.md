# Conceptual entity relationships
Not a physical schema. IDs and revision references are conceptual; tenant constraints apply across all tenant-owned edges.
```mermaid
erDiagram
 TENANT ||--o{ MEMBERSHIP : grants
 TENANT ||--o{ ORGANISATION : partitions
 ORGANISATION ||--o{ LEGAL_ENTITY : describes
 ORGANISATION ||--o{ FACILITY : describes
 ORGANISATION ||--o{ REPORTING_CYCLE : prepares
 REPORTING_CYCLE ||--o{ BOUNDARY_REVISION : configures
 BOUNDARY_REVISION ||--o{ SOURCE_DISPOSITION : records
 REPORTING_CYCLE ||--o{ DATA_REQUEST : schedules
 DATA_REQUEST ||--o{ ACTIVITY_REVISION : receives
 ACTIVITY_REVISION }o--o{ EVIDENCE_ARTIFACT : supports
 FACTOR_RELEASE ||--o{ FACTOR_REVISION : publishes
 CALCULATION_RUN ||--o{ METRIC_RESULT : produces
 CALCULATION_RUN }o--o{ ACTIVITY_REVISION : pins
 CALCULATION_RUN }o--o{ FACTOR_REVISION : pins
 BOUNDARY_REVISION ||--o{ CALCULATION_RUN : governs
 FRAMEWORK_EDITION ||--o{ DISCLOSURE_REQUIREMENT : defines
 DISCLOSURE_REQUIREMENT ||--o{ DISCLOSURE_MAPPING : maps
 METRIC_DEFINITION ||--o{ DISCLOSURE_MAPPING : supports
 REPORTING_CYCLE ||--o{ REPORT : produces
 REPORT ||--o{ REPORT_SNAPSHOT : releases
 REPORT_SNAPSHOT }o--o{ METRIC_RESULT : pins
 REPORTING_CYCLE ||--o{ IMPROVEMENT_ACTION : tracks
```
ReviewDecision and Finding target exact typed revision references; authorization and referential integrity must be enforced, not assumed from generic IDs. Facility/entity links are effective-dated and may be many-to-many; boundary allocations reference specific operations. ActivityRecord identity groups revisions; request-to-revision diagram simplifies this relationship. Narrative revisions, method versions, applicability and screening decisions also pinned in report manifest where relevant. Evidence may support multiple records within authorized tenant only. One tenant may have multiple organisations; MVP UI may constrain initial setup to one, pending product decision.
