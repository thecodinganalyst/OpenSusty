package com.opensusty.reportingsetup.internal;

import jakarta.persistence.*;
import java.io.Serializable;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name="reporting_cycle",schema="opensusty")
@IdClass(ReportingCycle.Key.class)
class ReportingCycle {
    @Id @Column(name="tenant_id") UUID tenantId;
    @Id UUID id;
    @Column(name="organisation_id") UUID organisationId;
    @Column(name="profile_revision") long profileRevision;
    @Column(name="period_start") LocalDate periodStart;
    @Column(name="period_end") LocalDate periodEnd;
    @Column(name="created_by") UUID createdBy;
    @Column(name="created_at") Instant createdAt;
    @ElementCollection
    @CollectionTable(name="reporting_cycle_objective",schema="opensusty",
            joinColumns={@JoinColumn(name="tenant_id",referencedColumnName="tenant_id"),@JoinColumn(name="cycle_id",referencedColumnName="id")})
    @Enumerated(EnumType.STRING)
    @Column(name="objective")
    Set<ReportingCycleService.Objective> objectives=new HashSet<>();

    protected ReportingCycle() {}
    ReportingCycle(UUID tenant,UUID organisation,long revision,UUID actor,ReportingCycleService.Period period,
                   Set<ReportingCycleService.Objective> objectives) {
        tenantId=tenant; id=UUID.randomUUID(); organisationId=organisation; profileRevision=revision;
        periodStart=period.start(); periodEnd=period.end(); createdBy=actor; createdAt=Instant.now();
        this.objectives.addAll(objectives);
    }
    public record Key(UUID tenantId,UUID id) implements Serializable {}
}
