package com.opensusty.identity.internal;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionTemplate;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class AuthorizationEvaluatorTest {
    @Autowired JdbcTemplate jdbc;
    @Autowired TransactionTemplate tx;
    @Autowired TenantProvisioningService provisioning;
    @Autowired AuthorizationEvaluator evaluator;

    @Test
    void deniesUnlessEveryGatePasses() {
        tx.executeWithoutResult(status -> {
            try {
                UUID t=UUID.randomUUID(), p=UUID.randomUUID(), c=UUID.randomUUID(), i=UUID.randomUUID();
                UUID d=UUID.randomUUID(), a=UUID.randomUUID(), g=UUID.randomUUID();
                provisioning.provision(t,"Synthetic",p);
                jdbc.update("INSERT INTO opensusty.authentication_connection VALUES (?,?,?, ?,true)",t,c,"issuer","client");
                jdbc.update("INSERT INTO opensusty.directory_connection VALUES (?,?,true)",t,d);
                jdbc.update("INSERT INTO opensusty.external_identity VALUES (?,?,?,?)",i,p,"issuer",i.toString());
                jdbc.update("INSERT INTO opensusty.provisioning_assignment VALUES (?,?,?,?,'DIRECTORY',true)",t,a,p,d);
                jdbc.update("INSERT INTO opensusty.assignment_login VALUES (?,?,?,?,?,?)",t,a,p,c,i,"issuer");
                jdbc.update("INSERT INTO opensusty.role_grant VALUES (?,?,?,?,?,'VIEWER','TENANT',?,now()-interval '1 day',null,true)",t,g,a,c,i,t);
                var login=new AuthorizationEvaluator.Login(t,p,c,i);
                var target=new AuthorizationEvaluator.Target(t,"TENANT",t);
                assertFalse(evaluator.allows(login,target,"report.read",true,true));
                jdbc.update("UPDATE opensusty.membership SET state='ACTIVE' WHERE tenant_id=? AND principal_id=?",t,p);
                assertTrue(evaluator.allows(login,target,"report.read",true,true));
                assertFalse(evaluator.allows(login,target,"report.publish",true,true));
                assertFalse(evaluator.allows(login,target,"report.read",false,true));
                assertFalse(evaluator.allows(login,target,"report.read",true,false));
                assertFalse(evaluator.allows(login,new AuthorizationEvaluator.Target(UUID.randomUUID(),"TENANT",t),"report.read",true,true));
                assertFalse(evaluator.allows(login,new AuthorizationEvaluator.Target(t,"FACILITY",UUID.randomUUID()),"report.read",true,true));
                assertFalse(evaluator.allows(new AuthorizationEvaluator.Login(t,p,c,UUID.randomUUID()),target,"report.read",true,true));
                for (String state : new String[]{"SUSPENDED","DEPROVISIONED"}) {
                    jdbc.update("UPDATE opensusty.membership SET state=? WHERE tenant_id=? AND principal_id=?",state,t,p);
                    assertFalse(evaluator.allows(login,target,"report.read",true,true));
                }
                jdbc.update("UPDATE opensusty.membership SET state='ACTIVE' WHERE tenant_id=? AND principal_id=?",t,p);
                for (String table : new String[]{"authentication_connection","directory_connection","provisioning_assignment","role_grant"}) {
                    String flag=table.endsWith("connection")?"enabled":"active";
                    UUID id=switch(table){case "authentication_connection"->c;case "directory_connection"->d;case "provisioning_assignment"->a;default->g;};
                    jdbc.update("UPDATE opensusty."+table+" SET "+flag+"=false WHERE tenant_id=? AND id=?",t,id);
                    assertFalse(evaluator.allows(login,target,"report.read",true,true),table);
                    jdbc.update("UPDATE opensusty."+table+" SET "+flag+"=true WHERE tenant_id=? AND id=?",t,id);
                }
                jdbc.update("UPDATE opensusty.role_grant SET valid_until=now()-interval '1 hour' WHERE tenant_id=? AND id=?",t,g);
                assertFalse(evaluator.allows(login,target,"report.read",true,true));
                jdbc.update("UPDATE opensusty.role_grant SET valid_until=null,valid_from=now()+interval '1 day' WHERE tenant_id=? AND id=?",t,g);
                assertFalse(evaluator.allows(login,target,"report.read",true,true));
            } finally { status.setRollbackOnly(); }
        });
    }

    @Test
    void unknownRolesAndPlatformPrivilegeAreNotGranted() {
        assertTrue(PermissionCatalogue.permissions("UNKNOWN").isEmpty());
        assertTrue(PermissionCatalogue.permissions("PLATFORM_ADMIN").isEmpty());
        assertFalse(PermissionCatalogue.permissions("TENANT_ADMIN").contains("evidence.read"));
        assertFalse(PermissionCatalogue.permissions("TENANT_ADMIN").contains("tenant.manage"));
    }
}
