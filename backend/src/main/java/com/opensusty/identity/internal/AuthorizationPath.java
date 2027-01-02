package com.opensusty.identity.internal;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Repository;
import static com.opensusty.identity.internal.ResourceAuthorizationPolicy.*;

/** Locks the exact login/source/role path; only locked grant IDs can authorize. */
@Repository
class AuthorizationPath {
    @PersistenceContext private EntityManager em;

    // Lock tenant before connection, identity, grants and owning context.
    boolean lockActiveTenant(UUID tenant) {
        return em.createNativeQuery("SELECT id FROM opensusty.tenant WHERE id=?1 AND NOT suspended FOR SHARE")
                .setParameter(1, tenant).getResultList().size() == 1;
    }

    boolean lockConnection(UUID tenant, UUID connection) {
        return em.createNativeQuery("""
                SELECT id FROM opensusty.authentication_connection
                WHERE tenant_id=?1 AND id=?2 AND enabled FOR SHARE
                """).setParameter(1, tenant).setParameter(2, connection).getResultList().size() == 1;
    }

    boolean lockIdentity(AuthorizationEvaluator.Login actor) {
        return em.createNativeQuery("""
                SELECT i.id FROM opensusty.external_identity i
                JOIN opensusty.authentication_connection c ON c.issuer=i.issuer
                WHERE c.tenant_id=?1 AND c.id=?2 AND c.enabled
                  AND i.id=?3 AND i.principal_id=?4 FOR SHARE OF i
                """).setParameter(1, actor.tenant()).setParameter(2, actor.connection())
                .setParameter(3, actor.identity()).setParameter(4, actor.principal())
                .getResultList().size() == 1;
    }

    private static final String PATH = """
            FROM opensusty.role_grant g
            JOIN opensusty.assignment_login l ON (l.tenant_id,l.assignment_id,l.connection_id,l.identity_id)
                =(g.tenant_id,g.assignment_id,g.connection_id,g.identity_id)
            JOIN opensusty.provisioning_assignment a ON (a.tenant_id,a.id)=(l.tenant_id,l.assignment_id)
            JOIN opensusty.membership m ON (m.tenant_id,m.principal_id)=(a.tenant_id,a.principal_id)
            JOIN opensusty.authentication_connection c ON (c.tenant_id,c.id)=(l.tenant_id,l.connection_id)
            JOIN opensusty.tenant t ON t.id=g.tenant_id
            WHERE NOT t.suspended AND g.tenant_id=?1 AND a.principal_id=?2 AND l.connection_id=?3 AND l.identity_id=?4
              AND g.scope_type=?5 AND g.scope_id=?6
              AND m.state='ACTIVE' AND c.enabled AND a.active AND g.active
            """;
    private static final String VALID = """
              AND g.valid_from<=clock_timestamp()
              AND (g.valid_until IS NULL OR g.valid_until>clock_timestamp())
            """;
    private static final String SOURCE_LOCKED = """
              AND ((a.source_type='MANUAL' AND a.directory_id IS NULL)
                   OR (a.source_type='DIRECTORY' AND EXISTS (
                       SELECT 1 FROM opensusty.directory_connection d
                       WHERE d.tenant_id=a.tenant_id AND d.id=a.directory_id AND d.enabled FOR SHARE
                   )))
            """;

    private Query pathQuery(String sql, AuthorizationEvaluator.Login actor, Resolved target) {
        return em.createNativeQuery(sql).setParameter(1, actor.tenant()).setParameter(2, actor.principal())
                .setParameter(3, actor.connection()).setParameter(4, actor.identity())
                .setParameter(5, target.scope().name()).setParameter(6, target.scopeId());
    }

    void flushChanges() { em.flush(); }

    List<UUID> lockGrants(AuthorizationEvaluator.Login actor, Resolved target) {
        List<?> rows = pathQuery("SELECT g.id " + PATH + SOURCE_LOCKED + " ORDER BY g.id FOR SHARE OF g,l,a,m",
                actor, target).getResultList();
        return rows.stream().map(UUID.class::cast).toList();
    }

    boolean permits(AuthorizationEvaluator.Login actor, Resolved target, Action action, List<UUID> locked) {
        // A grant inserted after the lock query must not become the authorization basis.
        for (UUID id : locked) {
            // Assurance audit access is time-limited; a nonexpiring grant cannot authorize it.
            String finite = action == Action.READ_AUDIT ? " AND g.valid_until IS NOT NULL" : "";
            List<?> roles = pathQuery("SELECT g.role_code " + PATH + SOURCE_LOCKED + VALID + finite + " AND g.id=?7",
                    actor, target).setParameter(7, id).getResultList();
            if (roles.size() == 1 && PermissionCatalogue.permissions((String)roles.getFirst()).contains(action.permission))
                return true;
        }
        return false;
    }
}
