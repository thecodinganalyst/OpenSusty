package com.opensusty.identity.internal;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionTemplate;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class ProvisioningServiceTest {
    @Autowired TenantProvisioningService provisioning;
    @Autowired MembershipService memberships;
    @Autowired JdbcTemplate jdbc;
    @Autowired TransactionTemplate transactions;

    @Test
    void provisioningAndInvitationsAreTenantScoped() {
        transactions.executeWithoutResult(tx -> {
            try {
                UUID a = UUID.randomUUID(), b = UUID.randomUUID(), p = UUID.randomUUID(), q = UUID.randomUUID();
                provisioning.provision(a, "Tenant A", p);
                provisioning.provision(b, "Tenant B", q);
                assertEquals(MembershipService.State.INVITED, memberships.state(a,p).orElseThrow());
                assertTrue(memberships.state(b,p).isEmpty());
                assertTrue(memberships.invite(b,p));
                assertFalse(memberships.invite(b,p));
                jdbc.update("UPDATE opensusty.membership SET state='SUSPENDED' WHERE tenant_id=? AND principal_id=?",a,p);
                assertFalse(memberships.invite(a,p));
                assertEquals(MembershipService.State.SUSPENDED,memberships.state(a,p).orElseThrow());
                assertEquals(MembershipService.State.INVITED,memberships.state(b,p).orElseThrow());
                jdbc.update("UPDATE opensusty.tenant SET suspended=true WHERE id=?", a);
                assertFalse(memberships.invite(a,q));
                assertTrue(memberships.state(a,q).isEmpty());
            } finally {
                tx.setRollbackOnly();
            }
        });
    }

    @Test
    void duplicateTenantDoesNotCreateAnotherPrincipal() {
        transactions.executeWithoutResult(tx -> {
            try {
                UUID a = UUID.randomUUID(), p = UUID.randomUUID(), q = UUID.randomUUID();
                provisioning.provision(a,"Tenant A",p);
                assertThrows(DataIntegrityViolationException.class, () -> provisioning.provision(a,"Duplicate",q));
            } finally {
                tx.setRollbackOnly();
            }
        });
    }

    @Test
    void invalidNameRejectedBeforePersistence() {
        UUID a = UUID.randomUUID(), p = UUID.randomUUID();
        assertThrows(IllegalArgumentException.class, () -> provisioning.provision(a," ",p));
        assertEquals(0, jdbc.queryForObject("SELECT count(*) FROM opensusty.tenant WHERE id=?",Integer.class,a));
    }
}
