package com.opensusty.identity.internal;

import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Internal invitation and lookup; never activates or grants access. */
@Service
class MembershipService {
    enum State { INVITED, ACTIVE, SUSPENDED, DEPROVISIONED }
    private final JdbcTemplate jdbc;

    MembershipService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional
    public boolean invite(UUID tenantId, UUID principalId) {
        Objects.requireNonNull(tenantId);
        Objects.requireNonNull(principalId);
        if (jdbc.queryForList("SELECT id FROM opensusty.tenant WHERE id=? AND NOT suspended FOR SHARE",
                UUID.class, tenantId).isEmpty()) return false;
        return jdbc.update("""
            INSERT INTO opensusty.membership(tenant_id,principal_id)
            VALUES (?,?) ON CONFLICT (tenant_id,principal_id) DO NOTHING
            """, tenantId, principalId) == 1;
    }

    @Transactional(readOnly = true)
    public Optional<State> state(UUID tenantId, UUID principalId) {
        Objects.requireNonNull(tenantId);
        Objects.requireNonNull(principalId);
        return jdbc.query("SELECT state FROM opensusty.membership WHERE tenant_id=? AND principal_id=?",
            (rs, row) -> State.valueOf(rs.getString(1)), tenantId, principalId).stream().findFirst();
    }
}
