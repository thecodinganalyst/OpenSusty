-- F01 / #53: invitations bind an existing stable identity, never an email.
CREATE TABLE opensusty.membership_invitation (
    tenant_id uuid NOT NULL,
    id uuid NOT NULL,
    principal_id uuid NOT NULL,
    connection_id uuid NOT NULL,
    identity_id uuid NOT NULL,
    issuer text NOT NULL,
    invited_by uuid NOT NULL,
    created_at timestamptz NOT NULL DEFAULT statement_timestamp(),
    expires_at timestamptz NOT NULL,
    state text NOT NULL DEFAULT 'PENDING' CHECK (state IN ('PENDING','ACCEPTED','REVOKED')),
    resolved_at timestamptz,
    PRIMARY KEY (tenant_id,id),
    FOREIGN KEY (tenant_id,principal_id) REFERENCES opensusty.membership(tenant_id,principal_id),
    FOREIGN KEY (tenant_id,invited_by) REFERENCES opensusty.membership(tenant_id,principal_id),
    FOREIGN KEY (tenant_id,connection_id,issuer) REFERENCES opensusty.authentication_connection(tenant_id,id,issuer),
    FOREIGN KEY (identity_id,principal_id,issuer) REFERENCES opensusty.external_identity(id,principal_id,issuer),
    CHECK (expires_at > created_at),
    CHECK ((state='PENDING' AND resolved_at IS NULL) OR (state<>'PENDING' AND resolved_at IS NOT NULL))
);
CREATE UNIQUE INDEX invitation_one_pending ON opensusty.membership_invitation(tenant_id,principal_id)
    WHERE state='PENDING';
CREATE TABLE opensusty.invitation_audit (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    invitation_id uuid NOT NULL,
    actor_id uuid NOT NULL,
    action text NOT NULL CHECK (action IN ('ISSUED','REVOKED','ACCEPTED')),
    occurred_at timestamptz NOT NULL DEFAULT statement_timestamp(),
    FOREIGN KEY (tenant_id,invitation_id) REFERENCES opensusty.membership_invitation(tenant_id,id),
    FOREIGN KEY (tenant_id,actor_id) REFERENCES opensusty.membership(tenant_id,principal_id)
);
