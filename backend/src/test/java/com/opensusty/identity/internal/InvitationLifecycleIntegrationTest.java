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
import java.util.Base64;
import java.util.Date;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DataAccessException;
import java.sql.SQLException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionTemplate;
import static org.junit.jupiter.api.Assertions.*;

/** Exercises the transactional service with PostgreSQL and cryptographically signed synthetic tokens. */
@SpringBootTest
class InvitationLifecycleIntegrationTest {
    private static KeyPair trusted, untrusted;
    @Autowired JdbcTemplate jdbc;
    @Autowired TransactionTemplate tx;
    @Autowired TenantProvisioningService provisioning;
    @Autowired InvitationService invitations;
    @Autowired VerifiedLoginService logins;
    @Autowired AuthorizationEvaluator authorization;
    @Autowired OidcLoginKeys keys;

    private final UUID tenant = UUID.randomUUID(), admin = UUID.randomUUID(), member = UUID.randomUUID(),
        adminAssignment = UUID.randomUUID(), adminGrant = UUID.randomUUID(), other = UUID.randomUUID(),
        connection = UUID.randomUUID(), alternateConnection = UUID.randomUUID(),
        adminIdentity = UUID.randomUUID(), memberIdentity = UUID.randomUUID(), otherIdentity = UUID.randomUUID();
    private final String issuer = "https://" + tenant + ".example";
    private static final String CLIENT = "client";

    @BeforeAll static void generateKeys() throws Exception {
        var generator = KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        trusted = generator.generateKeyPair();
        untrusted = generator.generateKeyPair();
    }

    @BeforeEach void setUp() {
        // Committed fixtures are visible to independently transacting worker threads.
        tx.executeWithoutResult(status -> {
            provisioning.provision(tenant, "Synthetic invitation tenant", admin);
            jdbc.update("UPDATE opensusty.membership SET state='ACTIVE' WHERE tenant_id=? AND principal_id=?", tenant, admin);
            for (UUID p : List.of(member, other)) {
                jdbc.update("INSERT INTO opensusty.principal VALUES (?)", p);
                jdbc.update("INSERT INTO opensusty.membership(tenant_id,principal_id) VALUES (?,?)", tenant, p);
            }
            for (UUID c : List.of(connection, alternateConnection)) {
                jdbc.update("INSERT INTO opensusty.authentication_connection VALUES (?,?,?,?,true)", tenant, c, issuer, CLIENT);
            }
            jdbc.update("INSERT INTO opensusty.external_identity VALUES (?,?,?,?),(?,?,?,?),(?,?,?,?)",
                    adminIdentity, admin, issuer, "admin", memberIdentity, member, issuer, "member",
                    otherIdentity, other, issuer, "other");
            jdbc.update("INSERT INTO opensusty.provisioning_assignment VALUES (?,?,?,null,'MANUAL',true)",
                    tenant, adminAssignment, admin);
            jdbc.update("INSERT INTO opensusty.assignment_login VALUES (?,?,?,?,?,?)",
                    tenant, adminAssignment, admin, connection, adminIdentity, issuer);
            jdbc.update("INSERT INTO opensusty.role_grant VALUES (?,?,?,?,?,'TENANT_ADMIN','TENANT',?,now()-interval '1 day',null,true)",
                    tenant, adminGrant, adminAssignment, connection, adminIdentity, tenant);
        });
        String encoded = Base64.getEncoder().encodeToString(trusted.getPublic().getEncoded());
        keys.setConnections(List.of(new OidcLoginKeys.Connection(tenant, connection, encoded),
                new OidcLoginKeys.Connection(tenant, alternateConnection, encoded)));
    }

    @AfterEach void cleanUp() {
        keys.setConnections(List.of());
        tx.executeWithoutResult(status -> {
            for (String table : List.of("invitation_audit", "membership_invitation", "role_grant", "assignment_login",
                    "provisioning_assignment", "authentication_connection", "directory_connection", "membership")) {
                jdbc.update("DELETE FROM opensusty." + table + " WHERE tenant_id=?", tenant);
            }
            for (UUID p : List.of(admin, member, other)) {
                jdbc.update("DELETE FROM opensusty.external_identity WHERE principal_id=?", p);
                jdbc.update("DELETE FROM opensusty.principal WHERE id=?", p);
            }
            jdbc.update("DELETE FROM opensusty.tenant WHERE id=?", tenant);
        });
    }

    @Test void signedIdentityAcceptanceEnablesOnlyExplicitLoginAndNoRole() {
        UUID id = issue();
        assertTrue(logins.verify(tenant, connection, memberToken()).isEmpty());
        assertFalse(invitations.accept(tenant, connection, token("member", untrusted, CLIENT, 300), id));
        assertFalse(invitations.accept(tenant, connection, token("member", trusted, "wrong", 300), id));
        assertFalse(invitations.accept(tenant, connection, token("member", trusted, CLIENT, -60), id));
        assertFalse(invitations.accept(tenant, connection, token("other", trusted, CLIENT, 300), id));
        assertFalse(invitations.accept(tenant, alternateConnection, memberToken(), id));
        assertFalse(invitations.accept(UUID.randomUUID(), connection, memberToken(), id));
        assertEquals("PENDING", state(id));
        assertEquals("INVITED", memberState());
        assertTrue(invitations.accept(tenant, connection, memberToken(), id));
        var login = logins.verify(tenant, connection, memberToken()).orElseThrow();
        assertEquals(memberIdentity, login.identity());
        assertEquals(member, login.principal());
        assertTrue(logins.verify(tenant, alternateConnection, memberToken()).isEmpty());
        assertFalse(authorization.allows(login, new AuthorizationEvaluator.Target(tenant, "TENANT", tenant),
                "iam.membership.manage", true, true));
        assertFalse(authorization.allows(login, new AuthorizationEvaluator.Target(tenant, "TENANT", tenant),
                "report.read", true, true));
        assertFalse(invitations.accept(tenant, connection, memberToken(), id));
        assertFalse(invitations.revoke(tenant, connection, adminToken(), id));
        assertEquals("ACCEPTED", state(id));
        assertEquals("ACTIVE", memberState());
        assertEquals(1, count("SELECT count(*) FROM opensusty.provisioning_assignment WHERE tenant_id=? AND id=? AND principal_id=? AND source_type='MANUAL' AND active", tenant,id,member));
        assertEquals(1, count("SELECT count(*) FROM opensusty.assignment_login WHERE tenant_id=? AND assignment_id=? AND connection_id=? AND identity_id=?",tenant,id,connection,memberIdentity));
        assertEquals(0, count("SELECT count(*) FROM opensusty.role_grant WHERE tenant_id=? AND assignment_id=?",tenant,id));
        assertEquals(1, auditCount(id, admin, "ISSUED"));
        assertEquals(1, auditCount(id, member, "ACCEPTED"));
    }

    @Test void boundsLifetimeAndReissuesExpiredInvitationWithoutLosingAudit() {
        assertTrue(invitations.issue(tenant, connection, adminToken(), member, connection, memberIdentity, 0).isEmpty());
        assertTrue(invitations.issue(tenant, connection, adminToken(), member, connection, memberIdentity, 169).isEmpty());
        UUID expired = issue();
        assertTrue(invitations.issue(tenant, connection, adminToken(), member, connection, memberIdentity, 24).isEmpty());
        jdbc.update("UPDATE opensusty.membership_invitation SET created_at=now()-interval '2 hours', expires_at=now()-interval '1 hour' WHERE tenant_id=? AND id=?", tenant, expired);
        assertFalse(invitations.accept(tenant, connection, memberToken(), expired));
        assertTrue(invitations.issue(tenant, connection, adminToken(), member, connection, otherIdentity, 24).isEmpty());
        assertEquals("PENDING", state(expired));
        UUID replacement = issue();
        assertEquals("REVOKED", state(expired));
        assertEquals(1, auditCount(expired, admin, "REVOKED"));
        assertFalse(invitations.accept(tenant, connection, memberToken(), expired));
        assertTrue(invitations.revoke(tenant, connection, adminToken(), replacement));
        assertFalse(invitations.revoke(tenant, connection, adminToken(), replacement));
        assertFalse(invitations.accept(tenant, connection, memberToken(), replacement));
        assertEquals(1, auditCount(replacement, admin, "REVOKED"));
        assertTrue(invitations.accept(tenant, connection, memberToken(), issue()));
    }

    @Test void revokedPermissionSuspendedActorsAndDisabledConnectionsFailClosed() {
        UUID id = issue();
        jdbc.update("UPDATE opensusty.role_grant SET active=false WHERE tenant_id=? AND id=?", tenant, adminGrant);
        assertFalse(invitations.revoke(tenant, connection, adminToken(), id));
        assertTrue(invitations.issue(tenant, connection, adminToken(), other, connection, otherIdentity, 24).isEmpty());
        jdbc.update("UPDATE opensusty.role_grant SET active=true WHERE tenant_id=? AND id=?", tenant, adminGrant);
        jdbc.update("UPDATE opensusty.membership SET state='SUSPENDED' WHERE tenant_id=? AND principal_id=?", tenant, admin);
        assertFalse(invitations.revoke(tenant, connection, adminToken(), id));
        jdbc.update("UPDATE opensusty.membership SET state='ACTIVE' WHERE tenant_id=? AND principal_id=?", tenant, admin);
        jdbc.update("UPDATE opensusty.authentication_connection SET enabled=false WHERE tenant_id=? AND id=?", tenant, connection);
        assertFalse(invitations.revoke(tenant, connection, adminToken(), id));
        assertFalse(invitations.accept(tenant, connection, memberToken(), id));
        jdbc.update("UPDATE opensusty.authentication_connection SET enabled=true WHERE tenant_id=? AND id=?", tenant, connection);
        jdbc.update("UPDATE opensusty.membership SET state='SUSPENDED' WHERE tenant_id=? AND principal_id=?", tenant, member);
        assertFalse(invitations.accept(tenant, connection, memberToken(), id));
        assertEquals("PENDING", state(id));
    }

    @Test void tenantSuspensionBlocksInvitationCommandsWithoutMutation() {
        UUID id = issue();
        String adminJwt = adminToken(), memberJwt = memberToken();
        var login = logins.verify(tenant, connection, adminJwt).orElseThrow();
        assertTrue(logins.verifyInvitation(tenant, connection, memberJwt).isPresent());
        jdbc.update("UPDATE opensusty.tenant SET suspended=true WHERE id=?", tenant);
        assertTrue(logins.verify(tenant, connection, adminJwt).isEmpty());
        assertTrue(logins.verifyInvitation(tenant, connection, memberJwt).isEmpty());
        assertFalse(authorization.allows(login, new AuthorizationEvaluator.Target(tenant, "TENANT", tenant),
                "iam.membership.manage", true, true));
        assertFalse(invitations.accept(tenant, connection, memberJwt, id));
        assertFalse(invitations.revoke(tenant, connection, adminJwt, id));
        assertTrue(invitations.issue(tenant, connection, adminJwt, other, connection, otherIdentity, 24).isEmpty());
        assertEquals("PENDING", state(id));
        assertEquals("INVITED", memberState());
        assertEquals(0, auditCount(id, member, "ACCEPTED"));
        assertEquals(0, auditCount(id, admin, "REVOKED"));
        assertEquals(1, count("SELECT count(*) FROM opensusty.membership_invitation WHERE tenant_id=?", tenant));
    }

    @Test void tenantSuspensionWaitsForInvitationAcceptanceTransaction() throws Exception {
        UUID id = issue();
        var executor = Executors.newSingleThreadExecutor();
        try {
            tx.executeWithoutResult(status -> {
                assertTrue(invitations.accept(tenant, connection, memberToken(), id));
                var attempted = executor.submit(() -> {
                    DataAccessException failure = assertThrows(DataAccessException.class, () ->
                            tx.executeWithoutResult(inner -> {
                                jdbc.execute("SET LOCAL lock_timeout='500ms'");
                                jdbc.update("UPDATE opensusty.tenant SET suspended=true WHERE id=?", tenant);
                            }));
                    Throwable cause = failure;
                    while (cause.getCause() != null) cause = cause.getCause();
                    assertInstanceOf(SQLException.class, cause);
                    assertEquals("55P03", ((SQLException) cause).getSQLState());
                    return true;
                });
                try { assertTrue(attempted.get(10, TimeUnit.SECONDS)); }
                catch (Exception ex) { throw new AssertionError(ex); }
            });
            jdbc.update("UPDATE opensusty.tenant SET suspended=true WHERE id=?", tenant);
            assertEquals("ACCEPTED", state(id));
            assertTrue(logins.verify(tenant, connection, memberToken()).isEmpty());
        } finally {
            executor.shutdownNow();
            assertTrue(executor.awaitTermination(10, TimeUnit.SECONDS));
        }
    }

    @Test void cannotActivateExistingActiveSourceImplicitly() {
        UUID id = issue();
        jdbc.update("INSERT INTO opensusty.provisioning_assignment VALUES (?,?,?,null,'MANUAL',true)", tenant, UUID.randomUUID(), member);
        assertFalse(invitations.accept(tenant, connection, memberToken(), id));
        assertEquals("PENDING", state(id));
        assertEquals("INVITED", memberState());
        assertEquals(0, auditCount(id, member, "ACCEPTED"));
    }

    @Test void lateDatabaseFailureRollsBackInvitationAndAssignment() {
        UUID id = issue();
        // A pre-existing inactive assignment with this ID causes a real uniqueness violation
        // after the invitation update. No mocked transaction manager or manually rolled back test.
        jdbc.update("INSERT INTO opensusty.provisioning_assignment VALUES (?,?,?,null,'MANUAL',false)", tenant, id, member);
        assertThrows(DataIntegrityViolationException.class,
                () -> invitations.accept(tenant, connection, memberToken(), id));
        assertEquals("PENDING", state(id));
        assertEquals("INVITED", memberState());
        assertEquals(0, auditCount(id, member, "ACCEPTED"));
        assertEquals(0, count("SELECT count(*) FROM opensusty.assignment_login WHERE tenant_id=? AND assignment_id=?", tenant,id));
        jdbc.update("DELETE FROM opensusty.provisioning_assignment WHERE tenant_id=? AND id=?", tenant,id);
        assertTrue(invitations.accept(tenant, connection, memberToken(), id));
    }

    @Test void commitSensitiveAdminAuthorizationLocksDirectoryAndGrant() throws Exception {
        UUID directory = UUID.randomUUID();
        jdbc.update("INSERT INTO opensusty.directory_connection VALUES (?,?,true)", tenant, directory);
        jdbc.update("UPDATE opensusty.provisioning_assignment SET source_type='DIRECTORY',directory_id=? WHERE tenant_id=? AND id=?",
                directory, tenant, adminAssignment);
        var executor = Executors.newSingleThreadExecutor();
        try {
            tx.executeWithoutResult(status -> {
                issue(); // Real command joins this transaction; locks must survive until commit.
                for (String update : List.of(
                        "UPDATE opensusty.role_grant SET active=false WHERE tenant_id=? AND id=?",
                        "UPDATE opensusty.directory_connection SET enabled=false WHERE tenant_id=? AND id=?")) {
                    UUID target = update.contains("role_grant") ? adminGrant : directory;
                    var attempted = executor.submit(() -> {
                        DataAccessException failure = assertThrows(DataAccessException.class, () ->
                                tx.executeWithoutResult(inner -> {
                                    jdbc.execute("SET LOCAL lock_timeout='1s'");
                                    jdbc.update(update, tenant, target);
                                }));
                        Throwable cause = failure;
                        while (cause.getCause() != null) cause = cause.getCause();
                        assertInstanceOf(SQLException.class, cause);
                        assertEquals("55P03", ((SQLException) cause).getSQLState());
                        return true;
                    });
                    try {
                        assertTrue(attempted.get(10, TimeUnit.SECONDS));
                    } catch (Exception ex) { throw new AssertionError("Expected concurrent revocation to wait for commit", ex); }
                }
            });
            jdbc.update("UPDATE opensusty.directory_connection SET enabled=false WHERE tenant_id=? AND id=?", tenant, directory);
            assertTrue(invitations.issue(tenant, connection, adminToken(), other, connection, otherIdentity, 24).isEmpty());
            jdbc.update("UPDATE opensusty.directory_connection SET enabled=true WHERE tenant_id=? AND id=?", tenant, directory);
            jdbc.update("UPDATE opensusty.role_grant SET active=false WHERE tenant_id=? AND id=?", tenant, adminGrant);
            assertTrue(invitations.issue(tenant, connection, adminToken(), other, connection, otherIdentity, 24).isEmpty());
        } finally {
            executor.shutdownNow();
            assertTrue(executor.awaitTermination(10, TimeUnit.SECONDS));
        }
    }

    @Test void sameIdentityInAnotherTenantCannotConsumeInvitation() {
        UUID id = issue(), otherTenant = UUID.randomUUID(), otherConnection = UUID.randomUUID();
        tx.executeWithoutResult(status -> {
            provisioning.provision(otherTenant, "Synthetic second tenant", member);
            jdbc.update("INSERT INTO opensusty.authentication_connection VALUES (?,?,?,?,true)", otherTenant, otherConnection, issuer, CLIENT);
        });
        try {
            var configured = new java.util.ArrayList<>(keys.getConnections());
            configured.add(new OidcLoginKeys.Connection(otherTenant, otherConnection,
                    Base64.getEncoder().encodeToString(trusted.getPublic().getEncoded())));
            keys.setConnections(configured);
            assertTrue(logins.verifyInvitation(otherTenant, otherConnection, memberToken()).isPresent());
            assertFalse(invitations.accept(otherTenant, otherConnection, memberToken(), id));
            assertEquals("INVITED", jdbc.queryForObject(
                    "SELECT state FROM opensusty.membership WHERE tenant_id=? AND principal_id=?", String.class, otherTenant, member));
            assertEquals("PENDING", state(id));
            assertEquals("INVITED", memberState());
        } finally {
            tx.executeWithoutResult(status -> {
                jdbc.update("DELETE FROM opensusty.authentication_connection WHERE tenant_id=?", otherTenant);
                jdbc.update("DELETE FROM opensusty.membership WHERE tenant_id=?", otherTenant);
                jdbc.update("DELETE FROM opensusty.tenant WHERE id=?", otherTenant);
            });
        }
    }

    @Test void rollbackAfterSuccessfulAcceptanceRestoresEveryWrite() {
        UUID id = issue();
        assertThrows(IllegalStateException.class, () -> tx.executeWithoutResult(status -> {
            assertTrue(invitations.accept(tenant, connection, memberToken(), id));
            assertEquals("ACTIVE", memberState());
            assertEquals(1, auditCount(id, member, "ACCEPTED"));
            throw new IllegalStateException("Synthetic enclosing transaction failure");
        }));
        assertEquals("PENDING", state(id));
        assertEquals("INVITED", memberState());
        assertEquals(0, auditCount(id, member, "ACCEPTED"));
        assertEquals(0, count("SELECT count(*) FROM opensusty.provisioning_assignment WHERE tenant_id=? AND id=?", tenant, id));
        assertEquals(0, count("SELECT count(*) FROM opensusty.assignment_login WHERE tenant_id=? AND assignment_id=?", tenant, id));
        assertTrue(invitations.accept(tenant, connection, memberToken(), id));
    }

    @Test void concurrentIssueCreatesOnePendingInvitation() throws Exception {
        String adminJwt = adminToken();
        Callable<Boolean> command = () -> invitations.issue(tenant, connection, adminJwt, member, connection, memberIdentity, 24).isPresent();
        assertOneWinner(command, command);
        assertEquals(1, count("SELECT count(*) FROM opensusty.membership_invitation WHERE tenant_id=? AND principal_id=? AND state='PENDING'",tenant,member));
        assertEquals(1, count("SELECT count(*) FROM opensusty.invitation_audit WHERE tenant_id=? AND action='ISSUED'",tenant));
    }

    @Test void concurrentAcceptanceHasOneWinnerAndOneAudit() throws Exception {
        UUID id = issue();
        String memberJwt = memberToken();
        Callable<Boolean> command = () -> invitations.accept(tenant, connection, memberJwt, id);
        assertOneWinner(command, command);
        assertEquals("ACTIVE", memberState());
        assertEquals("ACCEPTED", state(id));
        assertEquals(1, auditCount(id, member, "ACCEPTED"));
        assertEquals(1, count("SELECT count(*) FROM opensusty.assignment_login WHERE tenant_id=? AND assignment_id=?",tenant,id));
    }

    @Test void concurrentRevokeAndAcceptHaveOneWinner() throws Exception {
        UUID id = issue();
        String memberJwt = memberToken(), adminJwt = adminToken();
        assertOneWinner(() -> invitations.accept(tenant, connection, memberJwt, id),
                () -> invitations.revoke(tenant, connection, adminJwt, id));
        if ("ACCEPTED".equals(state(id))) {
            assertEquals("ACTIVE", memberState());
            assertEquals(1, auditCount(id, member, "ACCEPTED"));
            assertEquals(0, auditCount(id, admin, "REVOKED"));
        } else {
            assertEquals("REVOKED", state(id));
            assertEquals("INVITED", memberState());
            assertEquals(1, auditCount(id, admin, "REVOKED"));
            assertEquals(0, auditCount(id, member, "ACCEPTED"));
        }
    }

    private void assertOneWinner(Callable<Boolean> first, Callable<Boolean> second) throws Exception {
        var barrier = new CyclicBarrier(2);
        var executor = Executors.newFixedThreadPool(2);
        try {
            var a = executor.submit(() -> { barrier.await(10, TimeUnit.SECONDS); return first.call(); });
            var b = executor.submit(() -> { barrier.await(10, TimeUnit.SECONDS); return second.call(); });
            assertNotEquals(a.get(30, TimeUnit.SECONDS), b.get(30, TimeUnit.SECONDS));
        } finally {
            executor.shutdownNow();
            assertTrue(executor.awaitTermination(10, TimeUnit.SECONDS));
        }
    }

    private UUID issue() {
        return invitations.issue(tenant, connection, adminToken(), member, connection, memberIdentity, 24).orElseThrow();
    }

    private String state(UUID id) {
        return jdbc.queryForObject("SELECT state FROM opensusty.membership_invitation WHERE tenant_id=? AND id=?",String.class,tenant,id);
    }

    private String memberState() {
        return jdbc.queryForObject("SELECT state FROM opensusty.membership WHERE tenant_id=? AND principal_id=?",String.class,tenant,member);
    }

    private int auditCount(UUID id, UUID actor, String action) {
        return count("SELECT count(*) FROM opensusty.invitation_audit WHERE tenant_id=? AND invitation_id=? AND actor_id=? AND action=?",tenant,id,actor,action);
    }

    private int count(String sql, Object... args) {
        return jdbc.queryForObject(sql, Integer.class, args);
    }

    private String adminToken() { return token("admin", trusted, CLIENT, 300); }
    private String memberToken() { return token("member", trusted, CLIENT, 300); }
    private String token(String subject, KeyPair pair, String audience, long expirationSeconds) {
        try {
            var claims = new JWTClaimsSet.Builder().issuer(issuer).subject(subject).audience(audience)
                    .issueTime(Date.from(Instant.now().minusSeconds(120)))
                    .expirationTime(Date.from(Instant.now().plusSeconds(expirationSeconds)))
                    .claim("email", "same@example.invalid").build();
            var jwt = new SignedJWT(new JWSHeader(JWSAlgorithm.RS256), claims);
            jwt.sign(new RSASSASigner((RSAPrivateKey) pair.getPrivate()));
            return jwt.serialize();
        } catch (Exception ex) { throw new IllegalStateException(ex); }
    }
}
