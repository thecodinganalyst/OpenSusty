-- F02: tenant-owned draft profile revisions and pinned reporting periods.
CREATE TABLE opensusty.organisation (
    tenant_id uuid NOT NULL REFERENCES opensusty.tenant(id),
    id uuid NOT NULL,
    current_revision bigint NOT NULL CHECK (current_revision > 0),
    PRIMARY KEY (tenant_id,id)
);
CREATE TABLE opensusty.organisation_profile_revision (
    tenant_id uuid NOT NULL,
    organisation_id uuid NOT NULL,
    revision bigint NOT NULL CHECK (revision > 0),
    legal_name text NOT NULL CHECK (btrim(legal_name) <> ''),
    registration_id text CHECK (registration_id IS NULL OR btrim(registration_id) <> ''),
    jurisdiction text CHECK (jurisdiction IS NULL OR jurisdiction ~ '^[A-Z]{2}$'),
    entity_type text CHECK (entity_type IS NULL OR btrim(entity_type) <> ''),
    created_by uuid NOT NULL,
    created_at timestamptz NOT NULL,
    PRIMARY KEY (tenant_id,organisation_id,revision),
    FOREIGN KEY (tenant_id,organisation_id) REFERENCES opensusty.organisation(tenant_id,id),
    FOREIGN KEY (tenant_id,created_by) REFERENCES opensusty.membership(tenant_id,principal_id)
);
ALTER TABLE opensusty.organisation ADD CONSTRAINT organisation_current_profile_fk
    FOREIGN KEY (tenant_id,id,current_revision)
    REFERENCES opensusty.organisation_profile_revision(tenant_id,organisation_id,revision)
    DEFERRABLE INITIALLY DEFERRED;
CREATE TABLE opensusty.reporting_cycle (
    tenant_id uuid NOT NULL,
    id uuid NOT NULL,
    organisation_id uuid NOT NULL,
    profile_revision bigint NOT NULL,
    period_start date NOT NULL,
    period_end date NOT NULL CHECK (period_end >= period_start),
    created_by uuid NOT NULL,
    created_at timestamptz NOT NULL,
    PRIMARY KEY (tenant_id,id),
    UNIQUE (tenant_id,organisation_id,period_start,period_end),
    FOREIGN KEY (tenant_id,organisation_id,profile_revision)
        REFERENCES opensusty.organisation_profile_revision(tenant_id,organisation_id,revision),
    FOREIGN KEY (tenant_id,created_by) REFERENCES opensusty.membership(tenant_id,principal_id)
);
CREATE TABLE opensusty.reporting_cycle_objective (
    tenant_id uuid NOT NULL,
    cycle_id uuid NOT NULL,
    objective text NOT NULL CHECK (objective IN
        ('STATUTORY','GROUP','CUSTOMER','FINANCE','PROGRAMME','INTERNAL','VOLUNTARY','OTHER')),
    PRIMARY KEY (tenant_id,cycle_id,objective),
    FOREIGN KEY (tenant_id,cycle_id) REFERENCES opensusty.reporting_cycle(tenant_id,id)
);
