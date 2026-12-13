package com.opensusty.identity.internal;

import java.util.Objects;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Internal persistence commands only. Not an authorization boundary. */
@Service
class TenantProvisioningService {
    private final JdbcTemplate jdbc;

    TenantProvisioningService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional
    public void provision(UUID tenantId, String name, UUID principalId) {
        Objects.requireNonNull(tenantId);
        Objects.requireNonNull(principalId);
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Tenant name required");
        }
        jdbc.update("INSERT INTO opensusty.tenant(id,name) VALUES (?,?)", tenantId, name.strip());
        jdbc.update("INSERT INTO opensusty.principal(id) VALUES (?) ON CONFLICT (id) DO NOTHING", principalId);
        jdbc.update("INSERT INTO opensusty.membership(tenant_id,principal_id) VALUES (?,?)", tenantId, principalId);
    }
}
