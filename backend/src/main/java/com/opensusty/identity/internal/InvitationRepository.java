package com.opensusty.identity.internal;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

interface InvitationRepository extends JpaRepository<InvitationEntity, InvitationEntity.Key> {
    @Query(value = """
        SELECT id FROM opensusty.tenant WHERE id=?1 AND NOT suspended FOR SHARE
        """, nativeQuery = true)
    List<UUID> lockActiveTenant(UUID tenant);

    // PostgreSQL share locks protect the verified connection and identity until commit.
    @Query(value = """
        SELECT id FROM opensusty.authentication_connection
        WHERE tenant_id=?1 AND id=?2 AND enabled FOR SHARE
        """, nativeQuery = true)
    List<UUID> lockConnection(UUID tenant, UUID connection);

    @Query(value = """
        SELECT i.id FROM opensusty.external_identity i
        JOIN opensusty.authentication_connection c ON c.issuer=i.issuer
        WHERE c.tenant_id=?1 AND c.id=?2 AND c.enabled AND i.id=?3 AND i.principal_id=?4
        FOR SHARE OF i
        """, nativeQuery = true)
    List<UUID> lockIdentity(UUID tenant, UUID connection, UUID identity, UUID principal);

    // Lock the actual authorization path, including directory state when applicable.
    // The evaluator still decides permission and current validity after locks are acquired.
    @Query(value = """
        SELECT g.id FROM opensusty.role_grant g
        JOIN opensusty.assignment_login l ON (l.tenant_id,l.assignment_id,l.connection_id,l.identity_id)
            =(g.tenant_id,g.assignment_id,g.connection_id,g.identity_id)
        JOIN opensusty.provisioning_assignment a ON (a.tenant_id,a.id)=(l.tenant_id,l.assignment_id)
        JOIN opensusty.membership m ON (m.tenant_id,m.principal_id)=(a.tenant_id,a.principal_id)
        WHERE g.tenant_id=?1 AND a.principal_id=?2 AND l.connection_id=?3 AND l.identity_id=?4
          AND g.role_code='TENANT_ADMIN' AND g.scope_type='TENANT' AND g.scope_id=?1
          AND m.state='ACTIVE' AND a.active AND g.active
          AND g.valid_from<=clock_timestamp() AND (g.valid_until IS NULL OR g.valid_until>clock_timestamp())
          AND (a.source_type='MANUAL' OR EXISTS (
              SELECT 1 FROM opensusty.directory_connection d
              WHERE d.tenant_id=a.tenant_id AND d.id=a.directory_id AND d.enabled FOR SHARE
          ))
        FOR SHARE OF g,l,a,m
        """, nativeQuery = true)
    List<UUID> lockAdminGrants(UUID tenant, UUID principal, UUID connection, UUID identity);

    @Query(value = """
        SELECT active FROM opensusty.provisioning_assignment
        WHERE tenant_id=?1 AND principal_id=?2 FOR UPDATE
        """, nativeQuery = true)
    List<Boolean> lockAssignments(UUID tenant, UUID principal);

    @Query(value = """
        SELECT id FROM opensusty.membership_invitation
        WHERE tenant_id=?1 AND id=?2 FOR UPDATE
        """, nativeQuery = true)
    List<UUID> lockInvitation(UUID tenant, UUID invitation);

    @Query(value = """
        SELECT state FROM opensusty.membership
        WHERE tenant_id=?1 AND principal_id=?2 FOR UPDATE
        """, nativeQuery = true)
    List<String> lockMembership(UUID tenant, UUID principal);

    @Query(value = """
        SELECT id FROM opensusty.membership_invitation
        WHERE tenant_id=?1 AND principal_id=?2 AND state='PENDING'
          AND expires_at<=statement_timestamp() FOR UPDATE
        """, nativeQuery = true)
    List<UUID> lockExpired(UUID tenant, UUID principal);

    @Modifying
    @Query(value = """
            INSERT INTO opensusty.membership_invitation
                (tenant_id,id,principal_id,connection_id,identity_id,issuer,invited_by,expires_at)
            SELECT c.tenant_id,?1,i.principal_id,c.id,i.id,i.issuer,?2,
                   statement_timestamp() + (?3 * interval '1 hour')
            FROM opensusty.authentication_connection c
            JOIN opensusty.external_identity i ON i.issuer=c.issuer
            WHERE c.tenant_id=?4 AND c.id=?5 AND c.enabled AND i.id=?6 AND i.principal_id=?7
            ON CONFLICT DO NOTHING
            """, nativeQuery = true)
    int issue(UUID id, UUID actor, int hours, UUID tenant, UUID connection, UUID identity, UUID principal);

    @Modifying
    @Query(value = """
            UPDATE opensusty.membership_invitation
            SET state='REVOKED',resolved_at=statement_timestamp()
            WHERE tenant_id=?1 AND id=?2 AND state='PENDING'
            """, nativeQuery = true)
    int revoke(UUID tenant, UUID invitation);

    @Modifying
    @Query(value = """
            UPDATE opensusty.membership_invitation
            SET state='ACCEPTED',resolved_at=statement_timestamp()
            WHERE tenant_id=?1 AND id=?2 AND principal_id=?3 AND connection_id=?4 AND identity_id=?5
              AND state='PENDING' AND expires_at>clock_timestamp()
              AND EXISTS (SELECT 1 FROM opensusty.authentication_connection c
                          WHERE c.tenant_id=?1 AND c.id=?4 AND c.enabled)
            """, nativeQuery = true)
    int accept(UUID tenant, UUID invitation, UUID principal, UUID connection, UUID identity);

    // One independent, explicit manual assignment per accepted invitation; no roles granted.
    @Modifying
    @Query(value = """
        INSERT INTO opensusty.provisioning_assignment(tenant_id,id,principal_id,source_type,active)
        SELECT tenant_id,id,principal_id,'MANUAL',true FROM opensusty.membership_invitation
        WHERE tenant_id=?1 AND id=?2 AND state='ACCEPTED'
        """, nativeQuery = true)
    int createAssignment(UUID tenant, UUID invitation);

    @Modifying
    @Query(value = """
        INSERT INTO opensusty.assignment_login(tenant_id,assignment_id,principal_id,connection_id,identity_id,issuer)
        SELECT tenant_id,id,principal_id,connection_id,identity_id,issuer FROM opensusty.membership_invitation
        WHERE tenant_id=?1 AND id=?2 AND state='ACCEPTED'
        """, nativeQuery = true)
    int bindAssignment(UUID tenant, UUID invitation);

    @Modifying
    @Query(value = """
            UPDATE opensusty.membership SET state='ACTIVE'
            WHERE tenant_id=?1 AND principal_id=?2 AND state='INVITED'
            """, nativeQuery = true)
    int activate(UUID tenant, UUID principal);

    @Modifying
    @Query(value = """
            INSERT INTO opensusty.invitation_audit(id,tenant_id,invitation_id,actor_id,action)
            VALUES (?1,?2,?3,?4,?5)
            """, nativeQuery = true)
    int audit(UUID id, UUID tenant, UUID invitation, UUID actor, String action);
}
