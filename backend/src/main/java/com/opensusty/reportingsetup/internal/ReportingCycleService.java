package com.opensusty.reportingsetup.internal;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Internal draft persistence only; no opening/approval or user-facing access. */
@Service
class ReportingCycleService {
    @PersistenceContext private EntityManager em;
    enum Objective { STATUTORY,GROUP,CUSTOMER,FINANCE,PROGRAMME,INTERNAL,VOLUNTARY,OTHER }
    record Period(LocalDate start,LocalDate end) {
        Period {
            Objects.requireNonNull(start); Objects.requireNonNull(end);
            if(end.isBefore(start)) throw new IllegalArgumentException("End precedes start");
        }
    }
    record Draft(UUID tenant,UUID id,UUID organisation,long profileRevision,Period period,
                 Set<Objective> objectives,UUID actor,Instant createdAt) {
        Draft { objectives=Set.copyOf(objectives); }
    }

    @Transactional
    public Draft create(UUID tenant,UUID organisation,long profileRevision,UUID actor,Period period,Set<Objective> objectives) {
        Objects.requireNonNull(tenant); Objects.requireNonNull(organisation);
        Objects.requireNonNull(actor); Objects.requireNonNull(period);
        if(profileRevision<1) throw new IllegalArgumentException("Positive profile revision required");
        var cycle=new ReportingCycle(tenant,organisation,profileRevision,actor,period,Set.copyOf(objectives));
        em.persist(cycle);
        em.flush(); // Composite FK enforces exact same-tenant profile and revision; duplicate periods reject.
        return snapshot(cycle);
    }

    @Transactional(readOnly=true)
    public Optional<Draft> find(UUID tenant,UUID id) {
        return Optional.ofNullable(em.find(ReportingCycle.class,new ReportingCycle.Key(tenant,id)))
                .map(ReportingCycleService::snapshot);
    }
    private static Draft snapshot(ReportingCycle c) {
        return new Draft(c.tenantId,c.id,c.organisationId,c.profileRevision,new Period(c.periodStart,c.periodEnd),
                c.objectives,c.createdBy,c.createdAt);
    }
}
