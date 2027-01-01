-- F01/F15: general internal authorization audit, independent from invitation history.
-- Anonymous denials have no asserted tenant/actor/resource. No request payload or credentials.
CREATE TABLE opensusty.authorization_audit (
    id uuid PRIMARY KEY,
    tenant_id uuid,
    actor_id uuid,
    resource_kind text NOT NULL CHECK (resource_kind IN
        ('UNKNOWN','TENANT','LEGAL_ENTITY','FACILITY','DATA_REQUEST','REPORT','EVIDENCE')),
    resource_id uuid,
    scope_type text CHECK (scope_type IN ('TENANT','LEGAL_ENTITY','FACILITY','RESOURCE')),
    scope_id uuid,
    action text NOT NULL CHECK (action IN
        ('UNKNOWN','MANAGE_MEMBERSHIP','MANAGE_CONNECTION','MANAGE_MAPPING','CONFIGURE_REPORTING',
         'ASSIGN_REQUEST','SUBMIT_REQUEST','REVIEW_SUBMISSION','READ_EVIDENCE','READ_REPORT',
         'APPROVE_REPORT','PUBLISH_REPORT')),
    outcome text NOT NULL CHECK (outcome IN ('ALLOWED','DENIED','FAILED')),
    occurred_at timestamptz NOT NULL,
    FOREIGN KEY (tenant_id,actor_id) REFERENCES opensusty.membership(tenant_id,principal_id),
    CHECK ((tenant_id IS NULL AND actor_id IS NULL AND resource_id IS NULL)
        OR (tenant_id IS NOT NULL AND actor_id IS NOT NULL)),
    CHECK ((resource_id IS NULL AND scope_type IS NULL AND scope_id IS NULL)
        OR (resource_id IS NOT NULL AND scope_type IS NOT NULL AND scope_id IS NOT NULL)),
    CHECK (outcome <> 'ALLOWED' OR
        (tenant_id IS NOT NULL AND resource_id IS NOT NULL AND action <> 'UNKNOWN' AND resource_kind <> 'UNKNOWN'))
);
CREATE INDEX authorization_audit_tenant_time_idx ON opensusty.authorization_audit(tenant_id,occurred_at,id);
