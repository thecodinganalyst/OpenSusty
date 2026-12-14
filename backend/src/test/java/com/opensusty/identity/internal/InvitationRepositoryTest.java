package com.opensusty.identity.internal;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionTemplate;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class InvitationRepositoryTest {
    @Autowired InvitationRepository repository;
    @Autowired TenantProvisioningService provisioning;
    @Autowired JdbcTemplate jdbc;
    @Autowired TransactionTemplate tx;

    @Test void tenantBindingExpiryRevocationAndSingleUse() {
        tx.executeWithoutResult(status -> {
            try {
                UUID t=UUID.randomUUID(), p=UUID.randomUUID(), c=UUID.randomUUID(), i=UUID.randomUUID();
                UUID first=UUID.randomUUID(), second=UUID.randomUUID(), third=UUID.randomUUID();
                String issuer="https://"+t+".example";
                provisioning.provision(t,"Invitation fixture",p);
                jdbc.update("INSERT INTO opensusty.authentication_connection VALUES (?,?,?,?,true)",t,c,issuer,"client");
                jdbc.update("INSERT INTO opensusty.external_identity VALUES (?,?,?,?)",i,p,issuer,"subject");
                assertEquals(1,repository.issue(first,p,1,t,c,i,p));
                assertEquals(0,repository.issue(second,p,1,t,c,i,p));
                assertEquals(0,repository.accept(UUID.randomUUID(),first,p,c,i,t,c));
                assertEquals(0,repository.accept(t,first,p,c,UUID.randomUUID(),t,c));
                jdbc.update("UPDATE opensusty.membership_invitation SET created_at=now()-interval '2 hours', expires_at=now()-interval '1 hour' WHERE tenant_id=? AND id=?",t,first);
                assertEquals(0,repository.accept(t,first,p,c,i,t,c));
                assertEquals(java.util.List.of(first),repository.lockExpired(t,p));
                assertEquals(1,repository.revoke(t,first));
                assertEquals(1,repository.issue(second,p,1,t,c,i,p));
                assertEquals(1,repository.revoke(t,second));
                assertEquals(0,repository.accept(t,second,p,c,i,t,c));
                assertEquals(1,repository.issue(third,p,1,t,c,i,p));
                assertEquals(1,repository.accept(t,third,p,c,i,t,c));
                assertEquals(0,repository.accept(t,third,p,c,i,t,c));
                assertEquals(1,repository.activate(t,p));
                assertEquals(1,repository.audit(UUID.randomUUID(),t,third,p,"ACCEPTED"));
                assertEquals("ACTIVE",repository.lockMembership(t,p).getFirst());
            } finally { status.setRollbackOnly(); }
        });
    }
}
