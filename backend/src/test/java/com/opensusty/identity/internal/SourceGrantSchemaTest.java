package com.opensusty.identity.internal;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.jdbc.datasource.JdbcTransactionManager;
import javax.sql.DataSource;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class SourceGrantSchemaTest {
    @Autowired JdbcTemplate jdbc;
    @Autowired DataSource dataSource;

    @Test
    void sourceAndLoginBindingsAreTenantScopedAndInactiveByDefault() {
        new TransactionTemplate(new JdbcTransactionManager(dataSource)).executeWithoutResult(status -> {
            try {
                UUID a=UUID.randomUUID(), b=UUID.randomUUID(), p=UUID.randomUUID(), q=UUID.randomUUID();
                UUID c=UUID.randomUUID(), d=UUID.randomUUID(), i=UUID.randomUUID(), j=UUID.randomUUID(), s=UUID.randomUUID();
                jdbc.update("INSERT INTO opensusty.tenant(id,name) VALUES (?,?),(?,?)",a,"A",b,"B");
                jdbc.update("INSERT INTO opensusty.principal(id) VALUES (?),(?)",p,q);
                jdbc.update("INSERT INTO opensusty.membership(tenant_id,principal_id) VALUES (?,?),(?,?)",a,p,b,q);
                jdbc.update("INSERT INTO opensusty.authentication_connection(tenant_id,id,issuer,client_id) VALUES (?,?,?,?)",a,c,"issuer-a","client");
                jdbc.update("INSERT INTO opensusty.directory_connection(tenant_id,id) VALUES (?,?)",b,d);
                jdbc.update("INSERT INTO opensusty.external_identity VALUES (?,?,?,?)",i,p,"issuer-a","subject");
                jdbc.update("INSERT INTO opensusty.external_identity VALUES (?,?,?,?)",j,q,"issuer-a","other");
                jdbc.update("INSERT INTO opensusty.provisioning_assignment(tenant_id,id,principal_id,source_type) VALUES (?,?,?,'MANUAL')",a,s,p);
                jdbc.update("INSERT INTO opensusty.assignment_login VALUES (?,?,?,?,?,?)",a,s,p,c,i,"issuer-a");
                UUID g=UUID.randomUUID();
                jdbc.update("INSERT INTO opensusty.role_grant(tenant_id,id,assignment_id,connection_id,identity_id,role_code,scope_type,scope_id,valid_from) VALUES (?,?,?,?,?,'VIEWER','TENANT',?,now())",a,g,s,c,i,a);
                assertFalse(jdbc.queryForObject("SELECT active FROM opensusty.role_grant WHERE tenant_id=? AND id=?",Boolean.class,a,g));
                assertFalse(jdbc.queryForObject("SELECT active FROM opensusty.provisioning_assignment WHERE tenant_id=? AND id=?",Boolean.class,a,s));
                assertFalse(jdbc.queryForObject("SELECT enabled FROM opensusty.authentication_connection WHERE tenant_id=? AND id=?",Boolean.class,a,c));
                Object save=status.createSavepoint();
                assertThrows(DataIntegrityViolationException.class,()->jdbc.update("INSERT INTO opensusty.provisioning_assignment(tenant_id,id,principal_id,directory_id,source_type) VALUES (?,?,?,?,'DIRECTORY')",a,UUID.randomUUID(),p,d));
                status.rollbackToSavepoint(save);
                Object save2=status.createSavepoint();
                assertThrows(DataIntegrityViolationException.class,()->jdbc.update("INSERT INTO opensusty.assignment_login VALUES (?,?,?,?,?,?)",a,s,p,c,j,"issuer-a"));
                status.rollbackToSavepoint(save2);
                Object save3=status.createSavepoint();
                assertThrows(DataIntegrityViolationException.class,()->jdbc.update("UPDATE opensusty.role_grant SET role_code='PLATFORM_ADMIN' WHERE tenant_id=? AND id=?",a,g));
                status.rollbackToSavepoint(save3);
            } finally { status.setRollbackOnly(); }
        });
    }
}
