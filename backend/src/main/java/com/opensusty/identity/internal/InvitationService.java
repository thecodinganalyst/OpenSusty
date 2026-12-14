package com.opensusty.identity.internal;

import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Internal invitation commands. No public endpoints or implicit role grants. */
@Service
class InvitationService {
    private final InvitationRepository repository;
    private final VerifiedLoginService logins;
    private final AuthorizationEvaluator authorization;

    InvitationService(InvitationRepository repository, VerifiedLoginService logins, AuthorizationEvaluator authorization) {
        this.repository = repository;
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
        var states = repository.lockMembership(tenant, principal);
        if (!states.equals(java.util.List.of("INVITED"))) return Optional.empty();
        for (UUID expired : repository.lockExpired(tenant, principal)) {
            if (repository.revoke(tenant, expired) != 1)
                throw new IllegalStateException("Expired invitation retirement failed");
            audit(tenant, expired, actor.get().principal(), "REVOKED");
        }
        UUID id = UUID.randomUUID();
        int inserted = repository.issue(id, actor.get().principal(), lifetimeHours, tenant, connection, identity, principal);
        if (inserted != 1) return Optional.empty();
        audit(tenant,id,actor.get().principal(),"ISSUED");
        return Optional.of(id);
    }

    @Transactional
    public boolean revoke(UUID tenant, UUID adminConnection, String adminToken, UUID invitation) {
        if (tenant == null || invitation == null) return false;
        var actor = administrator(tenant, adminConnection, adminToken);
        if (actor.isEmpty()) return false;
        int changed = repository.revoke(tenant, invitation);
        if (changed != 1) return false;
        audit(tenant,invitation,actor.get().principal(),"REVOKED");
        return true;
    }

    @Transactional
    public boolean accept(UUID tenant, UUID connection, String token, UUID invitation) {
        if (tenant == null || connection == null || invitation == null) return false;
        var verified = logins.verifyInvitation(tenant, connection, token);
        if (verified.isEmpty()) return false;
        var login = verified.get();
        var states = repository.lockMembership(tenant, login.principal());
        if (!states.equals(java.util.List.of("INVITED"))) return false;
        int changed = repository.accept(tenant, invitation, login.principal(), connection, login.identity(), tenant, connection);
        if (changed != 1) return false;
        int activated = repository.activate(tenant, login.principal());
        if (activated != 1) throw new IllegalStateException("Invitation membership activation failed");
        audit(tenant, invitation, login.principal(), "ACCEPTED");
        return true;
    }

    private Optional<AuthorizationEvaluator.Login> administrator(UUID tenant, UUID connection, String token) {
        return logins.verify(tenant,connection,token).filter(login ->
            authorization.allows(login,new AuthorizationEvaluator.Target(tenant,"TENANT",tenant),
                "iam.membership.manage",true,true));
    }

    private void audit(UUID tenant, UUID invitation, UUID actor, String action) {
        if (repository.audit(UUID.randomUUID(),tenant,invitation,actor,action) != 1)
            throw new IllegalStateException("Invitation audit failed");
    }
}
