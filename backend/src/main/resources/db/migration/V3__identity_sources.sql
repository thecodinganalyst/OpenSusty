-- F01: tenant-scoped source and login bindings; no automatic grants.
ALTER TABLE opensusty.external_identity ADD UNIQUE (id, principal_id, issuer);
CREATE TABLE opensusty.authentication_connection (
    tenant_id uuid NOT NULL REFERENCES opensusty.tenant(id),
    id uuid NOT NULL,
    issuer text NOT NULL CHECK (btrim(issuer) <> ''),
    client_id text NOT NULL CHECK (btrim(client_id) <> ''),
    enabled boolean NOT NULL DEFAULT false,
    PRIMARY KEY (tenant_id,id),
    UNIQUE (tenant_id,id,issuer)
);
CREATE TABLE opensusty.directory_connection (
    tenant_id uuid NOT NULL REFERENCES opensusty.tenant(id),
    id uuid NOT NULL,
    enabled boolean NOT NULL DEFAULT false,
    PRIMARY KEY (tenant_id,id)
);
CREATE TABLE opensusty.provisioning_assignment (
    tenant_id uuid NOT NULL,
    id uuid NOT NULL,
    principal_id uuid NOT NULL,
    directory_id uuid,
    source_type text NOT NULL CHECK (source_type IN ('MANUAL','DIRECTORY')),
    active boolean NOT NULL DEFAULT false,
    PRIMARY KEY (tenant_id,id),
    UNIQUE (tenant_id,id,principal_id),
    FOREIGN KEY (tenant_id,principal_id) REFERENCES opensusty.membership(tenant_id,principal_id),
    FOREIGN KEY (tenant_id,directory_id) REFERENCES opensusty.directory_connection(tenant_id,id),
    CHECK ((source_type='MANUAL' AND directory_id IS NULL) OR
           (source_type='DIRECTORY' AND directory_id IS NOT NULL))
);
CREATE INDEX assignment_membership_idx ON opensusty.provisioning_assignment(tenant_id,principal_id);
CREATE INDEX assignment_directory_idx ON opensusty.provisioning_assignment(tenant_id,directory_id);
CREATE TABLE opensusty.assignment_login (
    tenant_id uuid NOT NULL,
    assignment_id uuid NOT NULL,
    principal_id uuid NOT NULL,
    connection_id uuid NOT NULL,
    identity_id uuid NOT NULL,
    issuer text NOT NULL,
    PRIMARY KEY (tenant_id,assignment_id,connection_id,identity_id),
    FOREIGN KEY (tenant_id,assignment_id,principal_id) REFERENCES opensusty.provisioning_assignment(tenant_id,id,principal_id),
    FOREIGN KEY (tenant_id,connection_id,issuer) REFERENCES opensusty.authentication_connection(tenant_id,id,issuer),
    FOREIGN KEY (identity_id,principal_id,issuer) REFERENCES opensusty.external_identity(id,principal_id,issuer)
);
CREATE TABLE opensusty.role_grant (
    tenant_id uuid NOT NULL,
    id uuid NOT NULL,
    assignment_id uuid NOT NULL,
    connection_id uuid NOT NULL,
    identity_id uuid NOT NULL,
    role_code text NOT NULL CHECK (role_code IN ('TENANT_ADMIN','SUSTAINABILITY_COORDINATOR','DATA_OWNER','CONTRIBUTOR','REVIEWER','APPROVER','PUBLISHER','ASSURANCE_PRACTITIONER','VIEWER')),
    scope_type text NOT NULL CHECK (scope_type IN ('TENANT','ORGANISATION','LEGAL_ENTITY','FACILITY','REPORTING_CYCLE','RESOURCE')),
    scope_id uuid NOT NULL,
    valid_from timestamptz NOT NULL,
    valid_until timestamptz,
    active boolean NOT NULL DEFAULT false,
    PRIMARY KEY (tenant_id,id),
    FOREIGN KEY (tenant_id,assignment_id,connection_id,identity_id) REFERENCES opensusty.assignment_login(tenant_id,assignment_id,connection_id,identity_id),
    CHECK (valid_until IS NULL OR valid_until > valid_from),
    CHECK (scope_type <> 'TENANT' OR scope_id = tenant_id)
);
CREATE INDEX role_grant_login_idx ON opensusty.role_grant(tenant_id,assignment_id,connection_id,identity_id);
