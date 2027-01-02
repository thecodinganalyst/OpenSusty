package com.opensusty.identity.internal;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.MACSigner;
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
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.context.properties.bind.Bindable;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.context.properties.source.MapConfigurationPropertySource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionTemplate;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class VerifiedLoginServiceTest {
    private static KeyPair keyA, keyB;
    private static final String ISSUER_A = "https://issuer-a.example";
    private static final String ISSUER_B = "https://issuer-b.example";
    private static final String CLIENT = "client";
    private static final String SUBJECT = "stable-subject";
    @Autowired JdbcTemplate jdbc;
    @Autowired TransactionTemplate tx;
    @Autowired TenantProvisioningService provisioning;
    @Autowired VerifiedLoginService service;
    @Autowired AuthorizationEvaluator evaluator;
    @Autowired OidcLoginKeys keys;

    @BeforeAll
    static void generateKeys() throws Exception {
        var generator = KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        keyA = generator.generateKeyPair();
        keyB = generator.generateKeyPair();
    }

    @Test
    void bindsExplicitKeyConfiguration() {
        UUID tenant = UUID.randomUUID(), connection = UUID.randomUUID();
        String encoded = Base64.getEncoder().encodeToString(keyA.getPublic().getEncoded());
        var source = new MapConfigurationPropertySource(Map.of(
                "opensusty.oidc.connections[0].tenant", tenant.toString(),
                "opensusty.oidc.connections[0].connection", connection.toString(),
                "opensusty.oidc.connections[0].public-key", encoded));
        var bound = new Binder(source).bind("opensusty.oidc", Bindable.of(OidcLoginKeys.class)).get();
        assertEquals(List.of(new OidcLoginKeys.Connection(tenant, connection, encoded)), bound.getConnections());
    }

    @Test
    void verifiesClaimsSignatureAndConfiguration() {
        tx.executeWithoutResult(status -> {
            try {
                var f = fixture();
                var valid = claims(ISSUER_A, SUBJECT, CLIENT);
                assertEquals(new AuthorizationEvaluator.Login(f.tenant, f.principal, f.connectionA, f.identityA),
                        service.verify(f.tenant, f.connectionA, sign(valid, keyA)).orElseThrow());
                assertDenied(f, claims(ISSUER_B, SUBJECT, CLIENT), keyA);
                assertDenied(f, claims(ISSUER_A, SUBJECT, "other-client"), keyA);
                assertDenied(f, claims(ISSUER_A, SUBJECT, CLIENT).audience(List.of(CLIENT, "other")), keyA);
                assertDenied(f, claims(null, SUBJECT, CLIENT), keyA);
                assertDenied(f, claims(ISSUER_A, SUBJECT, CLIENT).expirationTime(date(-120)), keyA);
                assertDenied(f, claims(ISSUER_A, SUBJECT, CLIENT).notBeforeTime(date(120)), keyA);
                assertDenied(f, claims(ISSUER_A, null, CLIENT), keyA);
                assertDenied(f, claims(ISSUER_A, " ", CLIENT), keyA);
                assertDenied(f, claims(ISSUER_A, SUBJECT, CLIENT).expirationTime(null), keyA);
                assertDenied(f, claims(ISSUER_A, SUBJECT, CLIENT), keyB);
                assertTrue(service.verify(f.tenant, f.connectionA, hmac(valid)).isEmpty());
                assertTrue(service.verify(f.tenant, f.connectionA, "not-a-jwt").isEmpty());
                keys.setConnections(List.of());
                assertTrue(service.verify(f.tenant, f.connectionA, sign(valid, keyA)).isEmpty());
                var entry = configured(f.tenant, f.connectionA, keyA);
                keys.setConnections(List.of(entry, entry));
                assertTrue(service.verify(f.tenant, f.connectionA, sign(valid, keyA)).isEmpty());
                keys.setConnections(List.of(new OidcLoginKeys.Connection(f.tenant, f.connectionA, "invalid")));
                assertTrue(service.verify(f.tenant, f.connectionA, sign(valid, keyA)).isEmpty());
            } finally {
                keys.setConnections(List.of());
                status.setRollbackOnly();
            }
        });
    }

    @Test
    void requiresCurrentTenantConnectionMembershipAndExplicitBinding() {
        tx.executeWithoutResult(status -> {
            try {
                var f = fixture();
                String token = sign(claims(ISSUER_A, SUBJECT, CLIENT), keyA);
                assertTrue(service.verify(UUID.randomUUID(), f.connectionA, token).isEmpty());
                UUID otherTenant = UUID.randomUUID(), otherConnection = UUID.randomUUID();
                provisioning.provision(otherTenant, "Other", UUID.randomUUID());
                jdbc.update("INSERT INTO opensusty.authentication_connection VALUES (?,?,?,?,true)",
                        otherTenant, otherConnection, ISSUER_A, CLIENT);
                keys.setConnections(List.of(configured(f.tenant, f.connectionA, keyA),
                        configured(f.tenant, f.connectionB, keyB), configured(otherTenant, otherConnection, keyA)));
                assertTrue(service.verify(otherTenant, otherConnection, token).isEmpty());
                assertTrue(service.verify(f.tenant, f.connectionB, token).isEmpty());
                assertTrue(service.verify(f.tenant, f.connectionA,
                        sign(claims(ISSUER_A, "unbound", CLIENT), keyA)).isEmpty());
                for (String state : List.of("INVITED", "SUSPENDED", "DEPROVISIONED")) {
                    jdbc.update("UPDATE opensusty.membership SET state=? WHERE tenant_id=? AND principal_id=?",
                            state, f.tenant, f.principal);
                    assertTrue(service.verify(f.tenant, f.connectionA, token).isEmpty());
                }
                jdbc.update("UPDATE opensusty.membership SET state='ACTIVE' WHERE tenant_id=? AND principal_id=?",
                        f.tenant, f.principal);
                jdbc.update("UPDATE opensusty.provisioning_assignment SET active=false WHERE tenant_id=? AND id=?",
                        f.tenant, f.assignment);
                assertTrue(service.verify(f.tenant, f.connectionA, token).isEmpty());
                jdbc.update("UPDATE opensusty.provisioning_assignment SET active=true WHERE tenant_id=? AND id=?",
                        f.tenant, f.assignment);
                UUID directory = UUID.randomUUID();
                jdbc.update("INSERT INTO opensusty.directory_connection VALUES (?,?,true)", f.tenant, directory);
                jdbc.update("UPDATE opensusty.provisioning_assignment SET source_type='DIRECTORY',directory_id=? WHERE tenant_id=? AND id=?",
                        directory, f.tenant, f.assignment);
                assertTrue(service.verify(f.tenant, f.connectionA, token).isPresent());
                jdbc.update("UPDATE opensusty.directory_connection SET enabled=false WHERE tenant_id=? AND id=?",
                        f.tenant, directory);
                assertTrue(service.verify(f.tenant, f.connectionA, token).isEmpty());
                jdbc.update("UPDATE opensusty.directory_connection SET enabled=true WHERE tenant_id=? AND id=?",
                        f.tenant, directory);
                jdbc.update("DELETE FROM opensusty.assignment_login WHERE tenant_id=? AND connection_id=?", f.tenant, f.connectionA);
                assertTrue(service.verify(f.tenant, f.connectionA, token).isEmpty());
            } finally {
                keys.setConnections(List.of());
                status.setRollbackOnly();
            }
        });
    }

    @Test
    void providersAndSameEmailRemainIndependent() {
        tx.executeWithoutResult(status -> {
            try {
                var f = fixture();
                String a = sign(claims(ISSUER_A, SUBJECT, CLIENT).claim("email", "same@example.invalid"), keyA);
                String b = sign(claims(ISSUER_B, SUBJECT, CLIENT).claim("email", "same@example.invalid"), keyB);
                assertEquals(f.identityA, service.verify(f.tenant, f.connectionA, a).orElseThrow().identity());
                assertTrue(service.verify(f.tenant, f.connectionB, b).isEmpty());
                jdbc.update("INSERT INTO opensusty.assignment_login VALUES (?,?,?,?,?,?)",
                        f.tenant, f.assignmentB, f.principalB, f.connectionB, f.identityB, ISSUER_B);
                assertEquals(f.identityB, service.verify(f.tenant, f.connectionB, b).orElseThrow().identity());
                assertEquals(f.principalB, service.verify(f.tenant, f.connectionB, b).orElseThrow().principal());
                jdbc.update("INSERT INTO opensusty.role_grant VALUES (?,?,?,?,?,'VIEWER','TENANT',?,now()-interval '1 day',null,true)",
                        f.tenant, UUID.randomUUID(), f.assignmentB, f.connectionB, f.identityB, f.tenant);
                var target = new AuthorizationEvaluator.Target(f.tenant, "TENANT", f.tenant);
                assertTrue(evaluator.allows(service.verify(f.tenant, f.connectionB, b).orElseThrow(),
                        target, "report.read", true, true));
                assertFalse(evaluator.allows(service.verify(f.tenant, f.connectionA, a).orElseThrow(),
                        target, "report.read", true, true));
                jdbc.update("UPDATE opensusty.authentication_connection SET enabled=false WHERE tenant_id=? AND id=?",
                        f.tenant, f.connectionA);
                assertTrue(service.verify(f.tenant, f.connectionA, a).isEmpty());
                assertEquals(f.identityB, service.verify(f.tenant, f.connectionB, b).orElseThrow().identity());
            } finally {
                keys.setConnections(List.of());
                status.setRollbackOnly();
            }
        });
    }

    @Test void suspensionIsTenantSpecificForSameExternalIdentity() {
        tx.executeWithoutResult(status -> {
            try {
                var f = fixture();
                UUID otherTenant=UUID.randomUUID(), otherConnection=UUID.randomUUID(), otherAssignment=UUID.randomUUID();
                provisioning.provision(otherTenant,"Other tenant",f.principal);
                jdbc.update("UPDATE opensusty.membership SET state='ACTIVE' WHERE tenant_id=?",otherTenant);
                jdbc.update("INSERT INTO opensusty.authentication_connection VALUES (?,?,?,?,true)",otherTenant,otherConnection,ISSUER_A,CLIENT);
                jdbc.update("INSERT INTO opensusty.provisioning_assignment VALUES (?,?,?,null,'MANUAL',true)",otherTenant,otherAssignment,f.principal);
                jdbc.update("INSERT INTO opensusty.assignment_login VALUES (?,?,?,?,?,?)",otherTenant,otherAssignment,f.principal,otherConnection,f.identityA,ISSUER_A);
                jdbc.update("INSERT INTO opensusty.role_grant VALUES (?,?,?,?,?,'VIEWER','TENANT',?,now()-interval '1 day',null,true)",
                        f.tenant,UUID.randomUUID(),f.assignment,f.connectionA,f.identityA,f.tenant);
                jdbc.update("INSERT INTO opensusty.role_grant VALUES (?,?,?,?,?,'VIEWER','TENANT',?,now()-interval '1 day',null,true)",
                        otherTenant,UUID.randomUUID(),otherAssignment,otherConnection,f.identityA,otherTenant);
                keys.setConnections(List.of(configured(f.tenant,f.connectionA,keyA),configured(otherTenant,otherConnection,keyA)));
                String jwt=sign(claims(ISSUER_A,SUBJECT,CLIENT),keyA);
                var login=service.verify(f.tenant,f.connectionA,jwt).orElseThrow();
                var target=new AuthorizationEvaluator.Target(f.tenant,"TENANT",f.tenant);
                assertTrue(evaluator.allows(login,target,"report.read",true,true));
                jdbc.update("UPDATE opensusty.tenant SET suspended=true WHERE id=?",f.tenant);
                assertTrue(service.verify(f.tenant,f.connectionA,jwt).isEmpty());
                assertFalse(evaluator.allows(login,target,"report.read",true,true));
                var other=service.verify(otherTenant,otherConnection,jwt).orElseThrow();
                assertEquals(f.identityA,other.identity());
                assertTrue(evaluator.allows(other,new AuthorizationEvaluator.Target(otherTenant,"TENANT",otherTenant),"report.read",true,true));
            } finally {
                keys.setConnections(List.of());
                status.setRollbackOnly();
            }
        });
    }

    private Fixture fixture() {
        UUID t = UUID.randomUUID(), p = UUID.randomUUID(), a = UUID.randomUUID();
        UUID pb = UUID.randomUUID(), ab = UUID.randomUUID();
        UUID ca = UUID.randomUUID(), cb = UUID.randomUUID(), ia = UUID.randomUUID(), ib = UUID.randomUUID();
        provisioning.provision(t, "Synthetic", p);
        jdbc.update("UPDATE opensusty.membership SET state='ACTIVE' WHERE tenant_id=? AND principal_id=?", t, p);
        jdbc.update("INSERT INTO opensusty.principal VALUES (?)", pb);
        jdbc.update("INSERT INTO opensusty.membership VALUES (?,?,'ACTIVE')", t, pb);
        jdbc.update("INSERT INTO opensusty.authentication_connection VALUES (?,?,?,?,true),(?,?,?,?,true)",
                t, ca, ISSUER_A, CLIENT, t, cb, ISSUER_B, CLIENT);
        jdbc.update("INSERT INTO opensusty.external_identity VALUES (?,?,?,?),(?,?,?,?)",
                ia, p, ISSUER_A, SUBJECT, ib, pb, ISSUER_B, SUBJECT);
        jdbc.update("INSERT INTO opensusty.provisioning_assignment VALUES (?,?,?,null,'MANUAL',true)", t, a, p);
        jdbc.update("INSERT INTO opensusty.provisioning_assignment VALUES (?,?,?,null,'MANUAL',true)", t, ab, pb);
        jdbc.update("INSERT INTO opensusty.assignment_login VALUES (?,?,?,?,?,?)", t, a, p, ca, ia, ISSUER_A);
        keys.setConnections(List.of(configured(t, ca, keyA), configured(t, cb, keyB)));
        return new Fixture(t, p, a, pb, ab, ca, cb, ia, ib);
    }

    private static OidcLoginKeys.Connection configured(UUID tenant, UUID connection, KeyPair key) {
        return new OidcLoginKeys.Connection(tenant, connection, Base64.getEncoder().encodeToString(key.getPublic().getEncoded()));
    }

    private void assertDenied(Fixture f, JWTClaimsSet.Builder claims, KeyPair key) {
        assertTrue(service.verify(f.tenant, f.connectionA, sign(claims, key)).isEmpty());
    }

    private static JWTClaimsSet.Builder claims(String issuer, String subject, String audience) {
        return new JWTClaimsSet.Builder().issuer(issuer).subject(subject).audience(audience)
                .issueTime(date(-60)).expirationTime(date(300));
    }

    private static Date date(long seconds) { return Date.from(Instant.now().plusSeconds(seconds)); }

    private static String sign(JWTClaimsSet.Builder claims, KeyPair key) {
        try {
            var jwt = new SignedJWT(new JWSHeader(JWSAlgorithm.RS256), claims.build());
            jwt.sign(new RSASSASigner((RSAPrivateKey) key.getPrivate()));
            return jwt.serialize();
        } catch (Exception e) { throw new IllegalStateException(e); }
    }

    private static String hmac(JWTClaimsSet.Builder claims) {
        try {
            var jwt = new SignedJWT(new JWSHeader(JWSAlgorithm.HS256), claims.build());
            jwt.sign(new MACSigner(new byte[32]));
            return jwt.serialize();
        } catch (Exception e) { throw new IllegalStateException(e); }
    }

    private record Fixture(UUID tenant, UUID principal, UUID assignment, UUID principalB, UUID assignmentB,
                           UUID connectionA, UUID connectionB, UUID identityA, UUID identityB) {}
}
