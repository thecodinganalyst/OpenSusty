package com.opensusty.organisation.internal;

import jakarta.persistence.*;
import java.io.Serializable;
import java.util.UUID;

@Entity
@Table(name="organisation",schema="opensusty")
@IdClass(Organisation.Key.class)
class Organisation {
    @Id @Column(name="tenant_id") UUID tenantId;
    @Id UUID id;
    @Column(name="current_revision") long currentRevision;

    protected Organisation() {}
    Organisation(UUID tenant,UUID id) {
        this.tenantId=tenant;
        this.id=id;
        this.currentRevision=1;
    }
    public record Key(UUID tenantId,UUID id) implements Serializable {}
}
