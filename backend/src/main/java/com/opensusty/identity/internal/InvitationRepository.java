package com.opensusty.identity.internal;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

interface InvitationRepository extends JpaRepository<InvitationEntity, InvitationEntity.Key> {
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
              AND state='PENDING' AND expires_at>statement_timestamp()
              AND EXISTS (SELECT 1 FROM opensusty.authentication_connection c
                          WHERE c.tenant_id=?6 AND c.id=?7 AND c.enabled)
            """, nativeQuery = true)
    int accept(UUID tenant, UUID invitation, UUID principal, UUID connection, UUID identity, UUID connectionTenant, UUID enabledConnection);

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
