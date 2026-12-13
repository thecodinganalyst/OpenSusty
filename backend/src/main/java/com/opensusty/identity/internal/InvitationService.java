package com.opensusty.identity.internal;

import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Internal invitation commands. No public endpoints or implicit role grants. */
@Service
class InvitationService {
    private final JdbcTemplate jdbc;
    private final VerifiedLoginService logins;
    private final AuthorizationEvaluator authorization;

    InvitationService(JdbcTemplate jdbc, VerifiedLoginService logins, AuthorizationEvaluator authorization) {
        this.jdbc = jdbc;
        this.logins = logins;
        this.authorization = authorization;
    }

    @Transactional
    public Optional<UUID> issue(UUID tenant, UUID adminConnection, String adminToken,
                                UUID principal, UUID connection, UUID identity, int lifetimeHours) {
        if (tenant == null || principal == null || connection == null || identity == null
                || lifetimeHours < 1 || lifetimeHours > 168) return Optional.empty();
        var actor = administrator(tenant, adminConnection, adminToken);
        if (actor.isEmpty()) return Optional.empty();
        var states = jdbc.queryForList("""
            SELECT state FROM opensusty.membership
            WHERE tenant_id=? AND principal_id=? FOR UPDATE
            """, String.class, tenant, principal);
        if (!states.equals(java.util.List.of("INVITED"))) return Optional.empty();
        UUID id = UUID.randomUUID();
        int inserted = jdbc.update("""
            INSERT INTO opensusty.membership_invitation
                (tenant_id,id,principal_id,connection_id,identity_id,issuer,invited_by,expires_at)
            SELECT c.tenant_id,?,i.principal_id,c.id,i.id,i.issuer,?,
                   statement_timestamp() + (? * interval '1 hour')
            FROM opensusty.authentication_connection c
            JOIN opensusty.external_identity i ON i.issuer=c.issuer
            WHERE c.tenant_id=? AND c.id=? AND c.enabled AND i.id=? AND i.principal_id=?
            ON CONFLICT DO NOTHING
            """, id, actor.get().principal(), lifetimeHours, tenant, connection, identity, principal);
        if (inserted != 1) return Optional.empty();
        audit(tenant,id,actor.get().principal(),"ISSUED");
        return Optional.of(id);
    }

    @Transactional
    public boolean revoke(UUID tenant, UUID adminConnection, String adminToken, UUID invitation) {
        if (tenant == null || invitation == null) return false;
        var actor = administrator(tenant, adminConnection, adminToken);
        if (actor.isEmpty()) return false;
        int changed = jdbc.update("""
            UPDATE opensusty.membership_invitation
            SET state='REVOKED',resolved_at=statement_timestamp()
            WHERE tenant_id=? AND id=? AND state='PENDING'
            """, tenant, invitation);
        if (changed != 1) return false;
        audit(tenant,invitation,actor.get().principal(),"REVOKED");
        return true;
    }

    private Optional<AuthorizationEvaluator.Login> administrator(UUID tenant, UUID connection, String token) {
        return logins.verify(tenant,connection,token).filter(login ->
            authorization.allows(login,new AuthorizationEvaluator.Target(tenant,"TENANT",tenant),
                "iam.membership.manage",true,true));
    }

    private void audit(UUID tenant, UUID invitation, UUID actor, String action) {
        jdbc.update("""
            INSERT INTO opensusty.invitation_audit(id,tenant_id,invitation_id,actor_id,action)
            VALUES (?,?,?,?,?)
            """, UUID.randomUUID(),tenant,invitation,actor,action);
    }
}
