package com.opensusty.identity.internal;

import java.security.KeyFactory;
import java.security.GeneralSecurityException;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.X509EncodedKeySpec;
import java.time.Duration;
import java.util.Base64;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtIssuerValidator;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Service;

@Service
@EnableConfigurationProperties(OidcLoginKeys.class)
class VerifiedLoginService {
    private final JdbcTemplate jdbc;
    private final OidcLoginKeys keys;

    VerifiedLoginService(JdbcTemplate jdbc, OidcLoginKeys keys) {
        this.jdbc = jdbc;
        this.keys = keys;
    }

    Optional<AuthorizationEvaluator.Login> verify(UUID tenant, UUID connection, String token) {
        return verify(tenant, connection, token, false);
    }

    /** Authentication only for an explicitly bound invitation; never grants application access. */
    Optional<AuthorizationEvaluator.Login> verifyInvitation(UUID tenant, UUID connection, String token) {
        return verify(tenant, connection, token, true);
    }

    private Optional<AuthorizationEvaluator.Login> verify(UUID tenant, UUID connection, String token, boolean invitation) {
        if (tenant == null || connection == null || token == null || token.isBlank()
                || keys.getConnections() == null) return Optional.empty();
        var configured = keys.getConnections().stream()
                .filter(k -> k != null && tenant.equals(k.tenant()) && connection.equals(k.connection()))
                .toList();
        if (configured.size() != 1) return Optional.empty();

        var connections = jdbc.query("""
            SELECT c.issuer,c.client_id FROM opensusty.authentication_connection c
            JOIN opensusty.tenant t ON t.id=c.tenant_id
            WHERE c.tenant_id=? AND c.id=? AND c.enabled AND NOT t.suspended
            """, (rs, row) -> new Connection(rs.getString(1), rs.getString(2)), tenant, connection);
        if (connections.size() != 1) return Optional.empty();
        var selected = connections.getFirst();
        Jwt jwt;
        try {
            RSAPublicKey key = publicKey(configured.getFirst().publicKey());
            if (key == null || key.getModulus().bitLength() < 2048) return Optional.empty();
            var decoder = NimbusJwtDecoder.withPublicKey(key).signatureAlgorithm(SignatureAlgorithm.RS256).build();
            var timestamp = new JwtTimestampValidator(Duration.ZERO);
            decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                    timestamp, new JwtIssuerValidator(selected.issuer()),
                    candidate -> candidate.getExpiresAt() != null
                            && candidate.getSubject() != null && !candidate.getSubject().isBlank()
                            && List.of(selected.clientId()).equals(candidate.getAudience())
                            ? OAuth2TokenValidatorResult.success()
                            : OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token"))));
            jwt = decoder.decode(token);
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }

        if (invitation) {
            var identities = jdbc.query("""
                SELECT i.principal_id,i.id FROM opensusty.external_identity i
                JOIN opensusty.membership m ON m.principal_id=i.principal_id AND m.tenant_id=?
                JOIN opensusty.authentication_connection c ON c.tenant_id=m.tenant_id AND c.issuer=i.issuer
                JOIN opensusty.tenant t ON t.id=m.tenant_id
                WHERE NOT t.suspended AND c.id=? AND c.enabled AND c.issuer=? AND c.client_id=?
                  AND i.subject=? AND m.state='INVITED'
                """, (rs, row) -> new AuthorizationEvaluator.Login(tenant,
                    rs.getObject(1, UUID.class), connection, rs.getObject(2, UUID.class)),
                    tenant, connection, selected.issuer(), selected.clientId(), jwt.getSubject());
            return identities.size() == 1 ? Optional.of(identities.getFirst()) : Optional.empty();
        }

        var matches = jdbc.query("""
            SELECT DISTINCT i.principal_id,i.id
            FROM opensusty.external_identity i
            JOIN opensusty.membership m ON m.principal_id=i.principal_id AND m.tenant_id=?
            JOIN opensusty.provisioning_assignment a ON (a.tenant_id,a.principal_id)=(m.tenant_id,m.principal_id)
            JOIN opensusty.assignment_login l ON (l.tenant_id,l.assignment_id,l.principal_id,l.identity_id)
                =(a.tenant_id,a.id,a.principal_id,i.id)
            JOIN opensusty.authentication_connection c ON (c.tenant_id,c.id,c.issuer)=(l.tenant_id,l.connection_id,i.issuer)
            LEFT JOIN opensusty.directory_connection d ON (d.tenant_id,d.id)=(a.tenant_id,a.directory_id)
            JOIN opensusty.tenant t ON t.id=m.tenant_id
            WHERE NOT t.suspended AND c.id=? AND c.enabled AND c.issuer=? AND c.client_id=?
              AND i.issuer=? AND i.subject=? AND m.state='ACTIVE' AND a.active
              AND ((a.source_type='MANUAL' AND a.directory_id IS NULL)
                   OR (a.source_type='DIRECTORY' AND d.enabled))
            """, (rs, row) -> new AuthorizationEvaluator.Login(tenant,
                    rs.getObject(1, UUID.class), connection, rs.getObject(2, UUID.class)),
                tenant, connection, selected.issuer(), selected.clientId(), selected.issuer(), jwt.getSubject());
        return matches.size() == 1 ? Optional.of(matches.getFirst()) : Optional.empty();
    }

    private RSAPublicKey publicKey(String encoded) {
        if (encoded == null) return null;
        try {
            return (RSAPublicKey) KeyFactory.getInstance("RSA")
                    .generatePublic(new X509EncodedKeySpec(Base64.getDecoder().decode(encoded)));
        } catch (GeneralSecurityException | ClassCastException | IllegalArgumentException e) {
            return null;
        }
    }

    private record Connection(String issuer, String clientId) {}
}
