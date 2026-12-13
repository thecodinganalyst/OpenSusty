package com.opensusty.identity.internal;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.beans.factory.annotation.Autowired;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class IdentitySchemaTest {
    @Autowired DataSource dataSource;
    @Test
    void stableIdentityAndTenantMembershipConstraints() throws SQLException {
        try (Connection c = dataSource.getConnection()) {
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
