package com.opensusty.organisation.internal;

import jakarta.persistence.*;
import java.io.Serializable;
import java.time.Instant;
import java.util.UUID;
import org.hibernate.annotations.Immutable;

@Entity
@Immutable
@Table(name="organisation_profile_revision",schema="opensusty")
@IdClass(OrganisationProfileRevision.Key.class)
class OrganisationProfileRevision {
    @Id @Column(name="tenant_id") UUID tenantId;
    @Id @Column(name="organisation_id") UUID organisationId;
    @Id long revision;
    @Column(name="legal_name") String legalName;
    @Column(name="registration_id") String registrationId;
    String jurisdiction;
    @Column(name="entity_type") String entityType;
    @Column(name="created_by") UUID createdBy;
    @Column(name="created_at") Instant createdAt;
    protected OrganisationProfileRevision() {}
    OrganisationProfileRevision(UUID tenant,UUID organisation,long revision,UUID actor,
                                OrganisationProfileService.Facts facts) {
        tenantId=tenant; organisationId=organisation; this.revision=revision;
        legalName=facts.legalName(); registrationId=facts.registrationId();
        jurisdiction=facts.jurisdiction(); entityType=facts.entityType();
        createdBy=actor; createdAt=Instant.now();
    }
    public record Key(UUID tenantId,UUID organisationId,long revision) implements Serializable {}
}
