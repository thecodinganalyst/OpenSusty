package com.opensusty.identity.internal;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;

/** Append only through this API; no update/delete or public audit queries. */
@Repository
class AuthorizationAuditWriter {
    @PersistenceContext private EntityManager em;

    void append(AuthorizationAuditEvent event) {
        em.persist(event);
        em.flush();
    }
}
