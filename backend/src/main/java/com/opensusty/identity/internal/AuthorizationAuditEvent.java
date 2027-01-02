package com.opensusty.identity.internal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import static com.opensusty.identity.internal.ResourceAuthorizationPolicy.*;

@Entity
@Table(name="authorization_audit", schema="opensusty")
class AuthorizationAuditEvent {
    @Id UUID id;
    @Column(name="tenant_id") UUID tenantId;
    @Column(name="actor_id") UUID actorId;
    @Column(name="resource_kind") String resourceKind;
    @Column(name="resource_id") UUID resourceId;
    @Column(name="scope_type") String scopeType;
    @Column(name="scope_id") UUID scopeId;
    String action;
    String outcome;
    @Column(name="occurred_at") Instant occurredAt;

    protected AuthorizationAuditEvent() {}

    AuthorizationAuditEvent(UUID correlation, AuthorizationEvaluator.Login actor, Kind kind, Resolved target,
                            Action action, String outcome) {
        this.id = correlation;
        this.tenantId = actor == null ? null : actor.tenant();
        this.actorId = actor == null ? null : actor.principal();
        this.resourceKind = kind == null ? "UNKNOWN" : kind.name();
        this.resourceId = actor == null || target == null ? null : target.resource();
        this.scopeType = actor == null || target == null ? null : target.scope().name();
        this.scopeId = actor == null || target == null ? null : target.scopeId();
        this.action = action == null ? "UNKNOWN" : action.name();
        this.outcome = outcome;
        this.occurredAt = Instant.now();
    }
}
