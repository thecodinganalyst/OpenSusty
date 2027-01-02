package com.opensusty.identity.internal;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.persistence.PersistenceContext;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Repository;

/** Internal narrow projection; must run inside the verified authorization transaction. */
@Repository
class AuthorizationAuditReader {
    @PersistenceContext private EntityManager em;

    record Entry(UUID id, UUID actor, UUID report, String action, Instant occurredAt) {}

    // Historical successful report decisions only. Anonymous, denied, failed, IAM,
    // other resource kinds and audit-read decisions are not in this view.
    Optional<Entry> findReportDecision(UUID tenant, UUID event) {
        return em.createQuery("""
                SELECT e FROM AuthorizationAuditEvent e
                WHERE e.id=:event AND e.tenantId=:tenant AND e.resourceKind='REPORT'
                  AND e.scopeType='RESOURCE' AND e.scopeId=e.resourceId AND e.outcome='ALLOWED'
                  AND e.action IN ('READ_REPORT','APPROVE_REPORT','PUBLISH_REPORT')
                """, AuthorizationAuditEvent.class)
                .setParameter("event",event).setParameter("tenant",tenant)
                .setLockMode(LockModeType.PESSIMISTIC_READ)
                .getResultList().stream().map(e->new Entry(e.id,e.actorId,e.resourceId,e.action,e.occurredAt)).findFirst();
    }
}
