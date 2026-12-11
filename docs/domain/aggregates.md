# Aggregate catalogue
Draft consistency boundaries. Every tenant-owned aggregate carries tenant identity; authorization is server-side. Mutable roots use optimistic revision checks; submitted/published revisions immutable. References across roots use IDs, not ownership cascades.
| Context / root | Owned state | Commands and invariants |
|---|---|---|
| IAM Tenant | provisioning state | provision/suspend; no cross-tenant access |
| IAM Membership | user, tenant, role grants | grant/revoke; authorized administrator, no self escalation |
| ORG Organisation | profile revisions | revise/confirm; unknown facts explicit |
| ORG LegalEntity / Facility | identity, effective-dated relationships | register/change; valid dates, no cyclic ownership hierarchy assumption (complex ownership reviewed) |
| SET ReportingCycle | period, objective, active configuration references | open/close/reopen; valid period, pinned configuration |
| SET ApplicabilityAssessment | decision revisions and source references | assess/review; unknown not exemption |
| SET MaterialityScreening | topic/lens decisions | propose/review; distinct lenses |
| SET Boundary | boundary revisions, operation allocations, source dispositions | propose/approve; valid shares, no duplicate allocation, unresolved visible |
| KNW FrameworkEdition | requirement definitions | publish/supersede; immutable published edition |
| KNW Definition / Mapping | versioned contract or mapping | publish/revise; dimensional compatibility, partial mapping explicit |
| COL DataRequest | assignment, workflow, active submission reference | assign/submit/review/reopen; idempotent request key |
| COL ActivityRecord | immutable observation revisions | revise/submit; explicit basis, period, unit, evidence |
| COL EvidenceArtifact | checksum, scan and access metadata | upload/quarantine/release; no access before authorization and scan |
| COL ImportBatch | staged rows, validation and commit state | stage/validate/commit; atomic default, idempotency |
| CAR FactorRelease | dataset provenance, publication state | stage/approve/publish; license and quality gate |
| CAR FactorDefinition | immutable factor revisions | publish/supersede; units and applicability, no historical mutation |
| CAR CalculationRun | pinned input manifest, result records | calculate/finalize; deterministic, no incompatible units |
| GOV Finding | rule revision, target, resolution | raise/resolve; non-waivable errors block |
| GOV ReviewDecision | exact target revision, actor, decision | record; immutable, no unauthorized/self approval by default |
| GOV AuditRecord | action and correlation metadata | append only; sensitive data minimized |
| DIS DisclosureDraft | coverage, narrative revision references | map/revise/review; no unsupported claim |
| DIS Report | draft revisions, active approval, snapshot references | assemble/approve/release/correct; published snapshot immutable |
| IMP ImprovementAction | owner, due date, evidence | assign/verify/close; closure evidence required |
Value objects: Quantity(decimal, unit), Period(start,end), TenantScopedId, RevisionRef, EvidenceRef, AllocationShare, DataBasis, ScopeMethod, Coverage, SourceProvenance, Money(currency, price year), ActorRef. Validate dimensions and ranges; no floating-point authoritative arithmetic.
Large collections (requests, evidence, results, findings) are separate roots or bounded records; do not load entire tenant/cycle as one aggregate. Factor release publication gates selection of constituent approved revisions; no partial visibility. Detailed cardinality and persistence strategy deferred.
