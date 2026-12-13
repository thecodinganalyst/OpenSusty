package com.opensusty.identity.internal;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;

class IdentitySchemaTest {
    @Test
    void stableIdentityAndTenantMembershipConstraints() throws SQLException {
        String url = System.getenv("DATABASE_URL");
        String user = System.getenv("DATABASE_USER");
        String password = System.getenv("DATABASE_PASSWORD");
        assertNotNull(url, "PostgreSQL test database required");
        // Isolated schema/database objects are not created outside the configured test DB.
        Flyway.configure().dataSource(url, user, password).load().migrate();
        try (Connection c = DriverManager.getConnection(url, user, password)) {
            c.setAutoCommit(false);
            try {
                String a = UUID.randomUUID().toString(), b = UUID.randomUUID().toString();
                String p = UUID.randomUUID().toString(), q = UUID.randomUUID().toString();
                String i = UUID.randomUUID().toString(), j = UUID.randomUUID().toString();
                try (var s = c.createStatement()) {
                    s.executeUpdate("INSERT INTO opensusty.tenant VALUES ('"+a+"','A'),('"+b+"','B')");
                    s.executeUpdate("INSERT INTO opensusty.principal VALUES ('"+p+"'),('"+q+"')");
                    s.executeUpdate("INSERT INTO opensusty.external_identity VALUES ('"+i+"','"+p+"','issuer-a','"+i+"'),('"+j+"','"+q+"','issuer-b','"+i+"')");
                    s.executeUpdate("INSERT INTO opensusty.membership(tenant_id,principal_id) VALUES ('"+a+"','"+p+"'),('"+b+"','"+p+"')");
                    s.executeUpdate("UPDATE opensusty.membership SET state='DEPROVISIONED' WHERE tenant_id='"+a+"' AND principal_id='"+p+"'");
                    try (var rows = s.executeQuery("SELECT state FROM opensusty.membership WHERE tenant_id='"+b+"' AND principal_id='"+p+"'")) {
                        assertTrue(rows.next());
                        assertEquals("INVITED", rows.getString(1));
                    }
                    var save = c.setSavepoint();
                    SQLException duplicate = assertThrows(SQLException.class, () -> s.executeUpdate(
                        "INSERT INTO opensusty.external_identity VALUES ('"+UUID.randomUUID()+"','"+q+"','issuer-a','"+i+"')"));
                    assertEquals("23505", duplicate.getSQLState());
                    c.rollback(save);
                    save = c.setSavepoint();
                    SQLException invalid = assertThrows(SQLException.class, () -> s.executeUpdate(
                        "UPDATE opensusty.membership SET state='UNKNOWN' WHERE tenant_id='"+b+"'"));
                    assertEquals("23514", invalid.getSQLState());
                    c.rollback(save);
                    save = c.setSavepoint();
                    SQLException orphan = assertThrows(SQLException.class, () -> s.executeUpdate(
                        "INSERT INTO opensusty.membership(tenant_id,principal_id) VALUES ('"+UUID.randomUUID()+"','"+p+"')"));
                    assertEquals("23503", orphan.getSQLState());
                    c.rollback(save);
                }
            } finally {
                c.rollback();
            }
        }
    }
}
