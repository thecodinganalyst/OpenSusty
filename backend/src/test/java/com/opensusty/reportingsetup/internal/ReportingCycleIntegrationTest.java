package com.opensusty.reportingsetup.internal;

import java.time.LocalDate;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionTemplate;
import static com.opensusty.reportingsetup.internal.ReportingCycleService.*;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class ReportingCycleIntegrationTest {
    @Autowired ReportingCycleService cycles;
    @Autowired JdbcTemplate jdbc;
    @Autowired TransactionTemplate tx;
    private final UUID tenant=UUID.randomUUID(),other=UUID.randomUUID(),actor=UUID.randomUUID(),otherActor=UUID.randomUUID(),org=UUID.randomUUID();
    private final Period period=new Period(LocalDate.of(2026,12,1),LocalDate.of(2027,11,30));

    private static void constraint(String state,org.junit.jupiter.api.function.Executable command) {
        RuntimeException failure=assertThrows(RuntimeException.class,command);
        for(Throwable cause=failure;cause!=null;cause=cause.getCause())
            if(cause instanceof java.sql.SQLException sql) {
                assertEquals(state,sql.getSQLState()); return;
            }
        fail("Expected PostgreSQL constraint failure",failure);
    }

    private void seed() {
        tx.executeWithoutResult(status->{
            jdbc.update("INSERT INTO opensusty.tenant(id,name) VALUES (?,?),(?,?)",tenant,"A",other,"B");
            jdbc.update("INSERT INTO opensusty.principal(id) VALUES (?),(?)",actor,otherActor);
            jdbc.update("INSERT INTO opensusty.membership(tenant_id,principal_id,state) VALUES (?,?,'ACTIVE'),(?,?,'ACTIVE')",tenant,actor,other,otherActor);
            jdbc.update("INSERT INTO opensusty.organisation VALUES (?,?,1)",tenant,org);
            jdbc.update("INSERT INTO opensusty.organisation_profile_revision(tenant_id,organisation_id,revision,legal_name,created_by,created_at) VALUES (?,?,1,'Synthetic',?,now())",tenant,org,actor);
        });
    }
    private void clean() {
        tx.executeWithoutResult(status->{
            jdbc.update("DELETE FROM opensusty.reporting_cycle_objective WHERE tenant_id IN (?,?)",tenant,other);
            jdbc.update("DELETE FROM opensusty.reporting_cycle WHERE tenant_id IN (?,?)",tenant,other);
            jdbc.update("DELETE FROM opensusty.organisation_profile_revision WHERE tenant_id=?",tenant);
            jdbc.update("DELETE FROM opensusty.organisation WHERE tenant_id=?",tenant);
            jdbc.update("DELETE FROM opensusty.membership WHERE tenant_id IN (?,?)",tenant,other);
            jdbc.update("DELETE FROM opensusty.principal WHERE id IN (?,?)",actor,otherActor);
            jdbc.update("DELETE FROM opensusty.tenant WHERE id IN (?,?)",tenant,other);
        });
    }

    @Test void fiscalPeriodAndObjectivesResumeWithPinnedRevision() {
        seed();
        try {
            var draft=cycles.create(tenant,org,1,actor,period,Set.of(Objective.VOLUNTARY,Objective.CUSTOMER));
            var saved=cycles.find(tenant,draft.id()).orElseThrow();
            assertEquals(period,saved.period()); assertEquals(1,saved.profileRevision());
            assertEquals(Set.of(Objective.VOLUNTARY,Objective.CUSTOMER),saved.objectives());
            assertThrows(UnsupportedOperationException.class,()->saved.objectives().add(Objective.STATUTORY));
            assertTrue(cycles.find(other,draft.id()).isEmpty());
            tx.executeWithoutResult(status->{
                jdbc.update("INSERT INTO opensusty.organisation_profile_revision(tenant_id,organisation_id,revision,legal_name,created_by,created_at) VALUES (?,?,2,'Revised',?,now())",tenant,org,actor);
                jdbc.update("UPDATE opensusty.organisation SET current_revision=2 WHERE tenant_id=? AND id=?",tenant,org);
            });
            assertEquals(1,cycles.find(tenant,draft.id()).orElseThrow().profileRevision());
            var next=cycles.create(tenant,org,2,actor,new Period(period.start().plusYears(1),period.end().plusYears(1)),Set.of());
            assertTrue(cycles.find(tenant,next.id()).orElseThrow().objectives().isEmpty());
            assertEquals(2,next.profileRevision());
        } finally {clean();}
    }

    @Test void invalidPeriodDuplicateAndForeignReferencesRejected() {
        assertThrows(IllegalArgumentException.class,()->new Period(period.end(),period.start()));
        seed();
        try {
            cycles.create(tenant,org,1,actor,period,Set.of());
            constraint("23505",()->cycles.create(tenant,org,1,actor,period,Set.of(Objective.VOLUNTARY)));
            constraint("23503",()->cycles.create(other,org,1,otherActor,period,Set.of()));
            constraint("23503",()->cycles.create(tenant,org,2,actor,new Period(period.start().plusYears(1),period.end().plusYears(1)),Set.of()));
            constraint("23503",()->cycles.create(tenant,org,1,otherActor,new Period(period.start().plusYears(1),period.end().plusYears(1)),Set.of()));
            assertEquals(1,jdbc.queryForObject("SELECT count(*) FROM opensusty.reporting_cycle WHERE tenant_id IN (?,?)",Integer.class,tenant,other));
        } finally {clean();}
    }
}
