-- F01: stable identity and tenant membership foundation. No grants or login endpoints.
CREATE TABLE opensusty.tenant (
    id uuid PRIMARY KEY,
    name text NOT NULL CHECK (btrim(name) <> '')
);
CREATE TABLE opensusty.principal (
    id uuid PRIMARY KEY
);
CREATE TABLE opensusty.external_identity (
    id uuid PRIMARY KEY,
    principal_id uuid NOT NULL REFERENCES opensusty.principal(id),
    issuer text NOT NULL CHECK (btrim(issuer) <> ''),
    subject text NOT NULL CHECK (btrim(subject) <> ''),
    UNIQUE (issuer, subject)
);
CREATE INDEX external_identity_principal_idx ON opensusty.external_identity(principal_id);
CREATE TABLE opensusty.membership (
    tenant_id uuid NOT NULL REFERENCES opensusty.tenant(id),
    principal_id uuid NOT NULL REFERENCES opensusty.principal(id),
    state text NOT NULL DEFAULT 'INVITED'
        CHECK (state IN ('INVITED','ACTIVE','SUSPENDED','DEPROVISIONED')),
    PRIMARY KEY (tenant_id, principal_id)
);
CREATE INDEX membership_principal_idx ON opensusty.membership(principal_id);
