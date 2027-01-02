package com.opensusty.organisation.internal;

import java.util.UUID;
import java.util.concurrent.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionTemplate;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class OrganisationProfileIntegrationTest {
    @Autowired OrganisationProfileService profiles;
    @Autowired JdbcTemplate jdbc;
    @Autowired TransactionTemplate tx;
    private final UUID tenant=UUID.randomUUID(),otherTenant=UUID.randomUUID(),actor=UUID.randomUUID();

    private static void constraint(String state,org.junit.jupiter.api.function.Executable command) {
        RuntimeException failure=assertThrows(RuntimeException.class,command);
        for(Throwable cause=failure;cause!=null;cause=cause.getCause())
            if(cause instanceof java.sql.SQLException sql) {
                assertEquals(state,sql.getSQLState()); return;
            }
        fail("Expected PostgreSQL constraint failure",failure);
    }

    private void seed() {
        jdbc.update("INSERT INTO opensusty.tenant(id,name) VALUES (?,?),(?,?)",tenant,"Synthetic",otherTenant,"Other");
        jdbc.update("INSERT INTO opensusty.principal(id) VALUES (?)",actor);
        jdbc.update("INSERT INTO opensusty.membership(tenant_id,principal_id,state) VALUES (?,?,'ACTIVE')",tenant,actor);
    }
    private void clean() {
        tx.executeWithoutResult(status->{
            jdbc.update("DELETE FROM opensusty.organisation_profile_revision WHERE tenant_id=?",tenant);
            jdbc.update("DELETE FROM opensusty.organisation WHERE tenant_id=?",tenant);
            jdbc.update("DELETE FROM opensusty.membership WHERE tenant_id=?",tenant);
            jdbc.update("DELETE FROM opensusty.principal WHERE id=?",actor);
            jdbc.update("DELETE FROM opensusty.tenant WHERE id IN (?,?)",tenant,otherTenant);
        });
    }

    @Test void draftResumeKeepsUnknownFactsAndImmutablePriorRevision() {
        seed();
        try {
            var first=profiles.create(tenant,actor,new OrganisationProfileService.Facts("Meridian",null,"SG",null));
            assertEquals(first.facts(),profiles.current(tenant,first.organisation()).orElseThrow().facts());
            assertNull(first.facts().registrationId());
            assertNull(first.facts().entityType());
            assertTrue(profiles.current(otherTenant,first.organisation()).isEmpty());
            assertTrue(profiles.revise(otherTenant,first.organisation(),1,actor,first.facts()).isEmpty());
            var second=profiles.revise(tenant,first.organisation(),1,actor,
                    new OrganisationProfileService.Facts("Meridian Revised","SYNTHETIC","SG","Private company")).orElseThrow();
            assertEquals(2,second.revision());
            assertEquals(first.facts(),profiles.revision(tenant,first.organisation(),1).orElseThrow().facts());
            assertEquals(second.facts(),profiles.current(tenant,first.organisation()).orElseThrow().facts());
            assertTrue(profiles.revise(tenant,first.organisation(),1,actor,first.facts()).isEmpty());
            assertTrue(profiles.revision(otherTenant,first.organisation(),1).isEmpty());
        } finally {clean();}
    }

    @Test void concurrentRevisionAllowsOneWriter() throws Exception {
        seed();
        var pool=Executors.newFixedThreadPool(2);
        try {
            var first=profiles.create(tenant,actor,new OrganisationProfileService.Facts("Meridian",null,null,null));
            var barrier=new CyclicBarrier(2);
            Callable<Boolean> edit=()->{
                barrier.await(10,TimeUnit.SECONDS);
                return profiles.revise(tenant,first.organisation(),1,actor,
                        new OrganisationProfileService.Facts("New name",null,null,null)).isPresent();
            };
            var a=pool.submit(edit); var b=pool.submit(edit);
            assertNotEquals(a.get(20,TimeUnit.SECONDS),b.get(20,TimeUnit.SECONDS));
            assertEquals(2,profiles.current(tenant,first.organisation()).orElseThrow().revision());
            assertEquals(2,jdbc.queryForObject("SELECT count(*) FROM opensusty.organisation_profile_revision WHERE tenant_id=?",Integer.class,tenant));
        } finally {
            pool.shutdownNow(); assertTrue(pool.awaitTermination(10,TimeUnit.SECONDS)); clean();
        }
    }

    @Test void invalidFactsAndCrossTenantActorRejected() {
        assertThrows(IllegalArgumentException.class,()->new OrganisationProfileService.Facts(" ",null,null,null));
        assertThrows(IllegalArgumentException.class,()->new OrganisationProfileService.Facts("Name",null,"Singapore",null));
        seed();
        try {
            constraint("23503",()->profiles.create(otherTenant,actor,
                    new OrganisationProfileService.Facts("Other",null,null,null)));
            assertEquals(0,jdbc.queryForObject("SELECT count(*) FROM opensusty.organisation WHERE tenant_id=?",Integer.class,otherTenant));
        } finally {clean();}
    }
}
