package com.opensusty.identity.internal;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.interfaces.RSAPrivateKey;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.function.Function;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionTemplate;
import static com.opensusty.identity.internal.ResourceAuthorizationPolicy.*;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Import(ResourceAuthorizationIntegrationTest.Policies.class)
class ResourceAuthorizationIntegrationTest {
    @Autowired JdbcTemplate jdbc;
    @Autowired TransactionTemplate tx;
    @Autowired TenantProvisioningService provisioning;
    @Autowired ResourceAuthorization guard;
    @Autowired AuthorizationAuditService auditReader;
    @Autowired OidcLoginKeys keys;
    private static KeyPair trusted, untrusted;
    private final UUID tenant = UUID.randomUUID(), otherTenant = UUID.randomUUID(), principal = UUID.randomUUID(),
            other = UUID.randomUUID(), connection = UUID.randomUUID(), secondConnection = UUID.randomUUID(),
            identity = UUID.randomUUID(), assignment = UUID.randomUUID(), secondAssignment = UUID.randomUUID(),
            directory = UUID.randomUUID(), entity = UUID.randomUUID(), facility = UUID.randomUUID(),
            sibling = UUID.randomUUID(), request = UUID.randomUUID(), entityRequest = UUID.randomUUID(),
            siblingRequest = UUID.randomUUID(), foreignRequest = UUID.randomUUID(), report = UUID.randomUUID(),
            unassigned = UUID.randomUUID(), own = UUID.randomUUID();
    private final String issuer = "https://" + tenant + ".example";
    private final List<UUID> anonymous = new ArrayList<>();

    @BeforeAll static void generateKeys() throws Exception {
        var generator = KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        trusted = generator.generateKeyPair();
        untrusted = generator.generateKeyPair();
    }

    @BeforeEach void setup() {
        // Persisted synthetic owning-context fixture, never a production migration or adapter.
        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS opensusty.authorization_test_resource (
                tenant_id uuid NOT NULL, id uuid NOT NULL, kind text NOT NULL,
                scope_type text NOT NULL, scope_id uuid NOT NULL,
                assigned uuid NOT NULL, submitter uuid NOT NULL, changed boolean NOT NULL DEFAULT false,
                PRIMARY KEY (tenant_id,id)
            )
            """);
        tx.executeWithoutResult(status -> {
            provisioning.provision(tenant, "Synthetic tenant", principal);
            provisioning.provision(otherTenant, "Synthetic other tenant", other);
            jdbc.update("UPDATE opensusty.membership SET state='ACTIVE' WHERE tenant_id=? AND principal_id=?", tenant, principal);
            for (UUID c : List.of(connection, secondConnection))
                jdbc.update("INSERT INTO opensusty.authentication_connection VALUES (?,?,?,?,true)", tenant,c,issuer,"client");
            jdbc.update("INSERT INTO opensusty.external_identity VALUES (?,?,?,?)", identity,principal,issuer,"subject");
            jdbc.update("INSERT INTO opensusty.directory_connection VALUES (?,?,true)", tenant,directory);
            jdbc.update("INSERT INTO opensusty.provisioning_assignment VALUES (?,?,?,?,'DIRECTORY',true)", tenant,assignment,principal,directory);
            jdbc.update("INSERT INTO opensusty.provisioning_assignment VALUES (?,?,?,null,'MANUAL',true)", tenant,secondAssignment,principal);
            jdbc.update("INSERT INTO opensusty.assignment_login VALUES (?,?,?,?,?,?)",tenant,assignment,principal,connection,identity,issuer);
            jdbc.update("INSERT INTO opensusty.assignment_login VALUES (?,?,?,?,?,?)",tenant,secondAssignment,principal,secondConnection,identity,issuer);
            fixture(tenant,request,Kind.DATA_REQUEST,Scope.FACILITY,facility,principal,other);
            fixture(tenant,entityRequest,Kind.DATA_REQUEST,Scope.LEGAL_ENTITY,entity,principal,other);
            fixture(tenant,siblingRequest,Kind.DATA_REQUEST,Scope.FACILITY,sibling,principal,other);
            fixture(otherTenant,foreignRequest,Kind.DATA_REQUEST,Scope.FACILITY,facility,principal,other);
            fixture(tenant,unassigned,Kind.DATA_REQUEST,Scope.FACILITY,facility,other,other);
            fixture(tenant,own,Kind.DATA_REQUEST,Scope.FACILITY,facility,principal,principal);
            fixture(tenant,report,Kind.REPORT,Scope.RESOURCE,report,principal,other);
        });
        String encoded = Base64.getEncoder().encodeToString(trusted.getPublic().getEncoded());
        keys.setConnections(List.of(new OidcLoginKeys.Connection(tenant,connection,encoded),
                new OidcLoginKeys.Connection(tenant,secondConnection,encoded)));
    }

    @AfterEach void cleanup() {
        keys.setConnections(List.of());
        tx.executeWithoutResult(status -> {
            for (UUID id : anonymous) jdbc.update("DELETE FROM opensusty.authorization_audit WHERE id=?",id);
            jdbc.update("DELETE FROM opensusty.authorization_test_resource WHERE tenant_id IN (?,?)",tenant,otherTenant);
            jdbc.update("DELETE FROM opensusty.authorization_audit WHERE tenant_id IN (?,?)",tenant,otherTenant);
            for (String table : List.of("role_grant","assignment_login","provisioning_assignment",
                    "authentication_connection","directory_connection","membership"))
                jdbc.update("DELETE FROM opensusty."+table+" WHERE tenant_id=?",tenant);
            jdbc.update("DELETE FROM opensusty.membership WHERE tenant_id=?",otherTenant);
            jdbc.update("DELETE FROM opensusty.external_identity WHERE principal_id=?",principal);
            jdbc.update("DELETE FROM opensusty.principal WHERE id IN (?,?)",principal,other);
            jdbc.update("DELETE FROM opensusty.tenant WHERE id IN (?,?)",tenant,otherTenant);
        });
    }

    @Test void actualTenantPolicyOnlyAllowsVerifiedIamPermissionAndAudits() {
        grant(connection,"TENANT_ADMIN",Scope.TENANT,tenant);
        var good = run(connection, Kind.TENANT, tenant, Action.MANAGE_MEMBERSHIP, r -> r.tenant());
        assertEquals(tenant,good.value().orElseThrow());
        assertAudit(good.correlation(),"ALLOWED",tenant,principal,tenant,"MANAGE_MEMBERSHIP");
        assertDenied(run(connection,Kind.TENANT,otherTenant,Action.MANAGE_MEMBERSHIP,never()));
        assertDenied(run(connection,Kind.TENANT,tenant,Action.READ_REPORT,never()));
        assertDenied(run(connection,Kind.EVIDENCE,request,Action.READ_EVIDENCE,never()));
        assertDenied(run(connection,Kind.TENANT,tenant,null,never()));
        var bad = guard.execute(tenant,connection,token(untrusted,"client",300),Kind.TENANT,tenant,
                Action.MANAGE_MEMBERSHIP,never());
        assertDenied(bad);
        assertAudit(bad.correlation(),"DENIED",null,null,null,"MANAGE_MEMBERSHIP");
        var expired = guard.execute(tenant,connection,token(trusted,"client",-60),Kind.TENANT,tenant,
                Action.MANAGE_MEMBERSHIP,never());
        assertDenied(expired);
        var wrongAudience = guard.execute(tenant,connection,token(trusted,"other-client",300),Kind.TENANT,tenant,
                Action.MANAGE_MEMBERSHIP,never());
        assertDenied(wrongAudience);
    }

    @Test void exactEntityAndFacilityScopeAndAssignmentAreResolvedFromOwningContext() {
        grant(connection,"CONTRIBUTOR",Scope.FACILITY,facility);
        grant(connection,"CONTRIBUTOR",Scope.LEGAL_ENTITY,entity);
        var good = run(connection,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,r -> r.scopeId());
        assertEquals(facility,good.value().orElseThrow());
        assertAudit(good.correlation(),"ALLOWED",tenant,principal,request,"SUBMIT_REQUEST");
        assertEquals(facility,jdbc.queryForObject("SELECT scope_id FROM opensusty.authorization_audit WHERE id=?",UUID.class,good.correlation()));
        assertEquals(entity,run(connection,Kind.DATA_REQUEST,entityRequest,Action.SUBMIT_REQUEST,r -> r.scopeId()).value().orElseThrow());
        assertDenied(run(connection,Kind.DATA_REQUEST,siblingRequest,Action.SUBMIT_REQUEST,never()));
        assertDenied(run(connection,Kind.DATA_REQUEST,unassigned,Action.SUBMIT_REQUEST,never()));
        var foreign = run(connection,Kind.DATA_REQUEST,foreignRequest,Action.SUBMIT_REQUEST,never());
        assertDenied(foreign);
        assertAudit(foreign.correlation(),"DENIED",tenant,principal,null,"SUBMIT_REQUEST");
        assertDenied(run(connection,Kind.DATA_REQUEST,UUID.randomUUID(),Action.SUBMIT_REQUEST,never()));
        grant(connection,"REVIEWER",Scope.FACILITY,facility);
        assertDenied(run(connection,Kind.DATA_REQUEST,own,Action.REVIEW_SUBMISSION,never()));
        assertTrue(run(connection,Kind.DATA_REQUEST,request,Action.REVIEW_SUBMISSION,r -> true).value().orElseThrow());
        grant(connection,"PUBLISHER",Scope.FACILITY,facility);
        assertDenied(run(connection,Kind.REPORT,report,Action.PUBLISH_REPORT,never()));
        grant(connection,"PUBLISHER",Scope.RESOURCE,report);
        assertTrue(run(connection,Kind.REPORT,report,Action.PUBLISH_REPORT,r -> true).value().orElseThrow());
    }

    @Test void grantsRemainSourceSpecificAndCurrent() {
        UUID grant = grant(connection,"CONTRIBUTOR",Scope.FACILITY,facility);
        assertDenied(run(secondConnection,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,never()));
        grant(secondConnection,"CONTRIBUTOR",Scope.FACILITY,facility);
        for (String table : List.of("role_grant","provisioning_assignment","directory_connection","authentication_connection")) {
            String flag = table.endsWith("connection") ? "enabled" : "active";
            UUID id = switch(table) {
                case "role_grant" -> grant; case "provisioning_assignment" -> assignment;
                case "directory_connection" -> directory; default -> connection;
            };
            jdbc.update("UPDATE opensusty."+table+" SET "+flag+"=false WHERE tenant_id=? AND id=?",tenant,id);
            var denied = run(connection,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,never());
            assertDenied(denied);
            assertTrue(run(secondConnection,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,r -> true).value().orElseThrow());
            jdbc.update("UPDATE opensusty."+table+" SET "+flag+"=true WHERE tenant_id=? AND id=?",tenant,id);
        }
        jdbc.update("UPDATE opensusty.role_grant SET valid_until=now()-interval '1 hour' WHERE tenant_id=? AND id=?",tenant,grant);
        assertDenied(run(connection,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,never()));
        jdbc.update("UPDATE opensusty.membership SET state='SUSPENDED' WHERE tenant_id=? AND principal_id=?",tenant,principal);
        for (UUID c : List.of(connection,secondConnection)) {
            var denied = run(c,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,never());
            assertDenied(denied);
        }
    }

    @Test void scopedAuditReadRequiresFiniteAssuranceGrantAndCurrentOwnerAccess() {
        grant(connection,"PUBLISHER",Scope.RESOURCE,report);
        UUID event=run(connection,Kind.REPORT,report,Action.PUBLISH_REPORT,r->true).correlation();
        grant(connection,"TENANT_ADMIN",Scope.TENANT,tenant);
        grant(connection,"VIEWER",Scope.RESOURCE,report);
        UUID iam=run(connection,Kind.TENANT,tenant,Action.MANAGE_MEMBERSHIP,r->true).correlation();
        assertDenied(readAudit(connection,event));
        UUID tenantAssurance=grant(connection,"ASSURANCE_PRACTITIONER",Scope.TENANT,tenant);
        jdbc.update("UPDATE opensusty.role_grant SET valid_until=now()+interval '1 day' WHERE id=?",tenantAssurance);
        assertDenied(readAudit(connection,event));
        UUID unrelated=grant(connection,"ASSURANCE_PRACTITIONER",Scope.RESOURCE,UUID.randomUUID());
        jdbc.update("UPDATE opensusty.role_grant SET valid_until=now()+interval '1 day' WHERE id=?",unrelated);
        assertDenied(readAudit(connection,event));
        UUID assurance=grant(connection,"ASSURANCE_PRACTITIONER",Scope.RESOURCE,report);
        assertDenied(readAudit(connection,event)); // nonexpiring grant
        jdbc.update("UPDATE opensusty.role_grant SET valid_until=now()+interval '1 day' WHERE id=?",assurance);
        var allowed=readAudit(connection,event);
        var entry=allowed.value().orElseThrow();
        assertEquals(event,entry.id());
        assertEquals(principal,entry.actor());
        assertEquals(report,entry.report());
        assertEquals("PUBLISH_REPORT",entry.action());
        assertNotNull(entry.occurredAt());
        assertAudit(allowed.correlation(),"ALLOWED",tenant,principal,event,"READ_AUDIT");
        assertDenied(readAudit(secondConnection,event)); // not bound to its login
        assertDenied(readAudit(connection,iam)); // no IAM or audit-read history
        assertDenied(readAudit(connection,allowed.correlation()));
        jdbc.update("UPDATE opensusty.authorization_test_resource SET assigned=? WHERE tenant_id=? AND id=?",other,tenant,report);
        assertDenied(readAudit(connection,event));
        jdbc.update("UPDATE opensusty.authorization_test_resource SET assigned=? WHERE tenant_id=? AND id=?",principal,tenant,report);
        jdbc.update("UPDATE opensusty.role_grant SET valid_until=now()-interval '1 hour' WHERE id=?",assurance);
        assertDenied(readAudit(connection,event));
        jdbc.update("UPDATE opensusty.role_grant SET valid_until=now()+interval '1 day',active=false WHERE id=?",assurance);
        assertDenied(readAudit(connection,event));
        jdbc.update("UPDATE opensusty.role_grant SET active=true WHERE id=?",assurance);
        jdbc.update("UPDATE opensusty.tenant SET suspended=true WHERE id=?",tenant);
        assertDenied(readAudit(connection,event));
        assertAudit(event,"ALLOWED",tenant,principal,report,"PUBLISH_REPORT");
    }

    @Test void auditReadNeverExposesAnonymousForeignOrDeniedEvents() {
        UUID assurance=grant(connection,"ASSURANCE_PRACTITIONER",Scope.RESOURCE,report);
        jdbc.update("UPDATE opensusty.role_grant SET valid_until=now()+interval '1 day' WHERE id=?",assurance);
        UUID foreign=UUID.randomUUID();
        jdbc.update("""
            INSERT INTO opensusty.authorization_audit(id,tenant_id,actor_id,resource_kind,resource_id,scope_type,scope_id,action,outcome,occurred_at)
            VALUES (?,?,?,'REPORT',?,'RESOURCE',?,'READ_REPORT','ALLOWED',now())
            """,foreign,otherTenant,other,report,report);
        assertDenied(readAudit(connection,foreign));
        var anonymousDecision=guard.execute(tenant,connection,token(untrusted,"client",300),Kind.REPORT,report,Action.READ_REPORT,never());
        assertDenied(anonymousDecision);
        assertDenied(readAudit(connection,anonymousDecision.correlation()));
        var rejected=run(connection,Kind.REPORT,report,Action.PUBLISH_REPORT,never());
        assertDenied(rejected);
        assertDenied(readAudit(connection,rejected.correlation()));
        assertDenied(readAudit(connection,UUID.randomUUID()));
    }

    private ResourceAuthorization.Result<AuthorizationAuditReader.Entry> readAudit(UUID c,UUID event) {
        return auditReader.readReportDecision(tenant,c,token(trusted,"client",300),event);
    }

    @Test void tenantSuspensionOverridesDirectoryAndManualGrants() {
        grant(connection,"CONTRIBUTOR",Scope.FACILITY,facility);
        grant(secondConnection,"CONTRIBUTOR",Scope.FACILITY,facility);
        for (UUID c : List.of(connection,secondConnection))
            assertTrue(run(c,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,r -> true).value().orElseThrow());
        jdbc.update("UPDATE opensusty.tenant SET suspended=true WHERE id=?",tenant);
        for (UUID c : List.of(connection,secondConnection))
            assertDenied(run(c,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,never()));
        assertFalse(changed());
        assertEquals(2,count("SELECT count(*) FROM opensusty.role_grant WHERE tenant_id=? AND active",tenant));
        assertEquals(2,count("SELECT count(*) FROM opensusty.provisioning_assignment WHERE tenant_id=? AND active",tenant));
    }

    @Test void suspensionWithinOperationRollsBackAndConcurrentSuspensionWaits() throws Exception {
        grant(connection,"CONTRIBUTOR",Scope.FACILITY,facility);
        var denied = run(connection,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,r -> {
            change(r);
            jdbc.update("UPDATE opensusty.tenant SET suspended=true WHERE id=?",tenant);
            return true;
        });
        assertDenied(denied);
        assertFalse(changed());
        assertFalse(jdbc.queryForObject("SELECT suspended FROM opensusty.tenant WHERE id=?",Boolean.class,tenant));
        var worker = Executors.newSingleThreadExecutor();
        try {
            assertTrue(run(connection,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,r -> {
                var blocked = worker.submit(() -> {
                    try {
                        tx.executeWithoutResult(status -> {
                            jdbc.execute("SET LOCAL lock_timeout='500ms'");
                            jdbc.update("UPDATE opensusty.tenant SET suspended=true WHERE id=?",tenant);
                        });
                        return false;
                    } catch (DataAccessException ex) {
                        for (Throwable cause=ex; cause!=null; cause=cause.getCause())
                            if (cause instanceof java.sql.SQLException sql && "55P03".equals(sql.getSQLState())) return true;
                        throw ex;
                    }
                });
                try { assertTrue(blocked.get(5,TimeUnit.SECONDS)); }
                catch (Exception ex) { throw new IllegalStateException(ex); }
                change(r);
                return true;
            }).value().orElseThrow());
            jdbc.update("UPDATE opensusty.tenant SET suspended=true WHERE id=?",tenant);
            assertDenied(run(connection,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,never()));
        } finally {
            worker.shutdownNow();
            assertTrue(worker.awaitTermination(10,TimeUnit.SECONDS));
        }
    }

    @Test void mutationRollbackAndDurableDecisionAudit() {
        UUID grant = grant(connection,"CONTRIBUTOR",Scope.FACILITY,facility);
        assertThrows(IllegalStateException.class, () -> run(connection,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,r -> {
            change(r);
            throw new IllegalStateException("Synthetic failure: never store this payload");
        }));
        assertFalse(changed());
        assertEquals(1,count("SELECT count(*) FROM opensusty.authorization_audit WHERE tenant_id=? AND outcome='FAILED'",tenant));
        var denied = run(connection,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,r -> {
            change(r);
            // Newly inserted grant cannot replace the locked authorization basis.
            jdbc.update("UPDATE opensusty.role_grant SET active=false WHERE tenant_id=? AND id=?",tenant,grant);
            grant(connection,"CONTRIBUTOR",Scope.FACILITY,facility);
            return true;
        });
        assertDenied(denied);
        assertFalse(changed());
        assertEquals(1,count("SELECT count(*) FROM opensusty.role_grant WHERE tenant_id=?",tenant));
        assertAudit(denied.correlation(),"DENIED",tenant,principal,request,"SUBMIT_REQUEST");
        var allowed = run(connection,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,r -> {change(r); return true;});
        assertTrue(changed());
        assertAudit(allowed.correlation(),"ALLOWED",tenant,principal,request,"SUBMIT_REQUEST");
        assertThrows(IllegalStateException.class, () -> tx.executeWithoutResult(status ->
                run(connection,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,never())));
    }

    @Test void concurrentRevocationCannotPassTheLockedOperation() throws Exception {
        UUID grant = grant(connection,"CONTRIBUTOR",Scope.FACILITY,facility);
        var worker = Executors.newSingleThreadExecutor();
        try {
            var result = run(connection,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,r -> {
                try {
                    for (String table : List.of("role_grant","directory_connection","provisioning_assignment","authentication_connection")) {
                        String flag = table.endsWith("connection") ? "enabled" : "active";
                        UUID id = switch(table) {
                            case "role_grant" -> grant; case "directory_connection" -> directory;
                            case "provisioning_assignment" -> assignment; default -> connection;
                        };
                        // PostgreSQL lock timeout is concrete evidence of an incompatible lock.
                        var blocked = worker.submit(() -> {
                            try {
                                tx.executeWithoutResult(status -> {
                                    jdbc.execute("SET LOCAL lock_timeout='500ms'");
                                    jdbc.update("UPDATE opensusty."+table+" SET "+flag+"=false WHERE tenant_id=? AND id=?",tenant,id);
                                });
                                return false;
                            } catch (DataAccessException e) {
                                for (Throwable cause=e; cause!=null; cause=cause.getCause())
                                    if (cause instanceof java.sql.SQLException sql && "55P03".equals(sql.getSQLState())) return true;
                                throw e;
                            }
                        });
                        assertTrue(blocked.get(5,TimeUnit.SECONDS),table);
                    }
                } catch (Exception e) { throw new IllegalStateException(e); }
                change(r);
                return true;
            });
            assertTrue(result.value().orElseThrow());
            jdbc.update("UPDATE opensusty.role_grant SET active=false WHERE tenant_id=? AND id=?",tenant,grant);
            assertDenied(run(connection,Kind.DATA_REQUEST,request,Action.SUBMIT_REQUEST,never()));
        } finally {
            worker.shutdownNow();
            assertTrue(worker.awaitTermination(10,TimeUnit.SECONDS));
        }
    }

    private void fixture(UUID t, UUID id, Kind kind, Scope scope, UUID scopeId, UUID assigned, UUID submitter) {
        jdbc.update("INSERT INTO opensusty.authorization_test_resource VALUES (?,?,?,?,?,?,?,false)",
                t,id,kind.name(),scope.name(),scopeId,assigned,submitter);
    }
    private UUID grant(UUID c,String role,Scope scope,UUID id) {
        UUID g=UUID.randomUUID();
        jdbc.update("INSERT INTO opensusty.role_grant VALUES (?,?,?,?,?,?,?,?,now()-interval '1 day',null,true)",
                tenant,g,c.equals(connection)?assignment:secondAssignment,c,identity,role,scope.name(),id);
        return g;
    }
    private <T> ResourceAuthorization.Result<T> run(UUID c,Kind kind,UUID id,Action action,Function<Resolved,T> fn) {
        return guard.execute(tenant,c,token(trusted,"client",300),kind,id,action,fn);
    }
    private static Function<Resolved,Boolean> never() {
        return r -> { fail("Denied operation must not run"); return false; };
    }
    private void assertDenied(ResourceAuthorization.Result<?> result) {
        assertEquals(ResourceAuthorization.Outcome.DENIED,result.outcome());
        assertTrue(result.value().isEmpty());
        assertEquals("DENIED",jdbc.queryForObject("SELECT outcome FROM opensusty.authorization_audit WHERE id=?",String.class,result.correlation()));
        if (jdbc.queryForObject("SELECT tenant_id IS NULL FROM opensusty.authorization_audit WHERE id=?",Boolean.class,result.correlation()))
            anonymous.add(result.correlation());
    }
    private void assertAudit(UUID id,String outcome,UUID t,UUID actor,UUID resource,String action) {
        var row=jdbc.queryForMap("SELECT outcome,tenant_id,actor_id,resource_id,action FROM opensusty.authorization_audit WHERE id=?",id);
        assertEquals(outcome,row.get("outcome")); assertEquals(t,row.get("tenant_id"));
        assertEquals(actor,row.get("actor_id")); assertEquals(resource,row.get("resource_id")); assertEquals(action,row.get("action"));
    }
    private void change(Resolved r) {
        assertEquals(1,jdbc.update("UPDATE opensusty.authorization_test_resource SET changed=true WHERE tenant_id=? AND id=?",r.tenant(),r.resource()));
    }
    private boolean changed() {
        return jdbc.queryForObject("SELECT changed FROM opensusty.authorization_test_resource WHERE tenant_id=? AND id=?",Boolean.class,tenant,request);
    }
    private int count(String sql,Object... params) { return jdbc.queryForObject(sql,Integer.class,params); }
    private String token(KeyPair key,String audience,long seconds) {
        try {
            var jwt = new SignedJWT(new JWSHeader(JWSAlgorithm.RS256),new JWTClaimsSet.Builder()
                    .issuer(issuer).subject("subject").audience(audience).issueTime(Date.from(Instant.now().minusSeconds(60)))
                    .expirationTime(Date.from(Instant.now().plusSeconds(seconds))).build());
            jwt.sign(new RSASSASigner((RSAPrivateKey)key.getPrivate()));
            return jwt.serialize();
        } catch (Exception e) { throw new IllegalStateException(e); }
    }

    @TestConfiguration(proxyBeanMethods=false)
    static class Policies {
        @Bean ResourceAuthorizationPolicy requestPolicy(JdbcTemplate jdbc) { return fixturePolicy(jdbc,Kind.DATA_REQUEST); }
        @Bean ResourceAuthorizationPolicy reportPolicy(JdbcTemplate jdbc) { return fixturePolicy(jdbc,Kind.REPORT); }
        private static ResourceAuthorizationPolicy fixturePolicy(JdbcTemplate jdbc,Kind kind) {
            return new ResourceAuthorizationPolicy() {
                @Override public Kind kind() { return kind; }
                @Override public Optional<Resolved> resolve(AuthorizationEvaluator.Login actor,UUID id,Action action) {
                    var rows=jdbc.query("""
                        SELECT tenant_id,id,scope_type,scope_id,assigned,submitter
                        FROM opensusty.authorization_test_resource
                        WHERE tenant_id=? AND id=? AND kind=? FOR UPDATE
                        """,(rs,row)->new Fixture(rs.getObject(1,UUID.class),rs.getObject(2,UUID.class),
                                Scope.valueOf(rs.getString(3)),rs.getObject(4,UUID.class),
                                rs.getObject(5,UUID.class),rs.getObject(6,UUID.class)),actor.tenant(),id,kind.name());
                    return rows.stream().filter(r->r.assigned.equals(actor.principal()))
                            .filter(r->action!=Action.REVIEW_SUBMISSION || !r.submitter.equals(actor.principal()))
                            .map(r->new Resolved(r.tenant,r.resource,r.scope,r.scopeId)).findFirst();
                }
            };
        }
        private record Fixture(UUID tenant,UUID resource,Scope scope,UUID scopeId,UUID assigned,UUID submitter) {}
    }
}
