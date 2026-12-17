package com.opensusty.identity.internal;

import jakarta.persistence.*;
import java.io.Serializable;
import java.util.UUID;

@Entity
@Table(name="membership_invitation", schema="opensusty")
@IdClass(InvitationEntity.Key.class)
class InvitationEntity {
    @Id @Column(name="tenant_id") UUID tenantId;
    @Id UUID id;
    @Column(name="principal_id") UUID principalId;
    @Column(name="connection_id") UUID connectionId;
    @Column(name="identity_id") UUID identityId;
    String issuer;
    @Column(name="invited_by") UUID invitedBy;
    @Column(name="created_at") java.time.Instant createdAt;
    @Column(name="expires_at") java.time.Instant expiresAt;
    String state;
    @Column(name="resolved_at") java.time.Instant resolvedAt;

    protected InvitationEntity() {}
    public record Key(UUID tenantId, UUID id) implements Serializable {}
}
