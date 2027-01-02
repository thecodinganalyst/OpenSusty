package com.opensusty.identity.internal;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Only existing IAM tenant administration targets; not a tenant-wide data grant. */
@Component
class TenantAuthorizationPolicy implements ResourceAuthorizationPolicy {
    @PersistenceContext private EntityManager em;

    @Override public Kind kind() { return Kind.TENANT; }

    @Override public Optional<Resolved> resolve(AuthorizationEvaluator.Login actor, UUID resource, Action action) {
        if (!actor.tenant().equals(resource) || action == null ||
                !(action == Action.MANAGE_MEMBERSHIP || action == Action.MANAGE_CONNECTION ||
                  action == Action.MANAGE_MAPPING)) return Optional.empty();
        if (em.createNativeQuery("SELECT id FROM opensusty.tenant WHERE id=?1 AND NOT suspended FOR SHARE")
                .setParameter(1, actor.tenant()).getResultList().size() != 1) return Optional.empty();
        return Optional.of(new Resolved(actor.tenant(), resource, Scope.TENANT, resource));
    }
}
