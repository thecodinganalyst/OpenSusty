package com.opensusty.identity.internal;

import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/** Internal eligibility check, not an authentication or resource ownership boundary. */
@Service
class AuthorizationEvaluator {
    private final JdbcTemplate jdbc;
    AuthorizationEvaluator(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    record Login(UUID tenant, UUID principal, UUID connection, UUID identity) {}
    record Target(UUID tenant, String scopeType, UUID scopeId) {}

    // Only trusted future callers may supply verified login and resource/workflow decisions.
    boolean allows(Login login, Target target, String permission, boolean verifiedLogin,
                   boolean resourceAndWorkflowAllowed) {
        if (!verifiedLogin || !resourceAndWorkflowAllowed || login == null || target == null
                || login.tenant() == null || login.principal() == null || login.connection() == null
                || login.identity() == null || !login.tenant().equals(target.tenant())
                || target.scopeId() == null || target.scopeType() == null || permission == null) return false;
        if ("TENANT".equals(target.scopeType()) && !target.tenant().equals(target.scopeId())) return false;
        return jdbc.queryForList("""
            SELECT g.role_code
            FROM opensusty.role_grant g
            JOIN opensusty.assignment_login l ON (l.tenant_id,l.assignment_id,l.connection_id,l.identity_id)
                = (g.tenant_id,g.assignment_id,g.connection_id,g.identity_id)
            JOIN opensusty.provisioning_assignment a ON (a.tenant_id,a.id)=(l.tenant_id,l.assignment_id)
            JOIN opensusty.membership m ON (m.tenant_id,m.principal_id)=(a.tenant_id,a.principal_id)
            JOIN opensusty.authentication_connection c ON (c.tenant_id,c.id)=(l.tenant_id,l.connection_id)
            LEFT JOIN opensusty.directory_connection d ON (d.tenant_id,d.id)=(a.tenant_id,a.directory_id)
            JOIN opensusty.tenant t ON t.id=g.tenant_id
            WHERE NOT t.suspended AND g.tenant_id=? AND a.principal_id=? AND l.connection_id=? AND l.identity_id=?
              AND m.state='ACTIVE' AND c.enabled AND a.active AND g.active
              AND ((a.source_type='MANUAL' AND a.directory_id IS NULL)
                   OR (a.source_type='DIRECTORY' AND d.enabled))
              AND g.valid_from <= statement_timestamp()
              AND (g.valid_until IS NULL OR g.valid_until > statement_timestamp())
              AND g.scope_type=? AND g.scope_id=?
            """, String.class, login.tenant(),login.principal(),login.connection(),login.identity(),
            target.scopeType(),target.scopeId()).stream()
            .anyMatch(role -> PermissionCatalogue.permissions(role).contains(permission));
    }
}
