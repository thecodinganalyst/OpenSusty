package com.opensusty.organisation.internal;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.persistence.PersistenceContext;
import java.time.Instant;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Internal persistence commands only; not a verified-user authorization interface. */
@Service
class OrganisationProfileService {
    @PersistenceContext private EntityManager em;

    record Facts(String legalName,String registrationId,String jurisdiction,String entityType) {
        Facts {
            legalName=required(legalName);
            registrationId=optional(registrationId);
            jurisdiction=optional(jurisdiction);
            if(jurisdiction!=null && !jurisdiction.matches("[A-Z]{2}"))
                throw new IllegalArgumentException("Jurisdiction must be an uppercase two-letter code or unknown");
            entityType=optional(entityType);
        }
        private static String required(String value) {
            String result=optional(value);
            if(result==null) throw new IllegalArgumentException("Legal name required");
            return result;
        }
        private static String optional(String value) {
            if(value==null) return null;
            if(value.isBlank()) throw new IllegalArgumentException("Use null for unknown facts");
            return value.strip();
        }
    }
    record Draft(UUID tenant,UUID organisation,long revision,Facts facts,UUID actor,Instant createdAt) {}

    @Transactional
    public Draft create(UUID tenant,UUID actor,Facts facts) {
        Objects.requireNonNull(tenant); Objects.requireNonNull(actor); Objects.requireNonNull(facts);
        var root=new Organisation(tenant,UUID.randomUUID());
        em.persist(root);
        em.flush(); // FK to current revision intentionally deferred until commit.
        return append(root,actor,facts);
    }

    @Transactional
    public Optional<Draft> revise(UUID tenant,UUID organisation,long expectedRevision,UUID actor,Facts facts) {
        Objects.requireNonNull(tenant); Objects.requireNonNull(organisation);
        Objects.requireNonNull(actor); Objects.requireNonNull(facts);
        // Serialize writers with a root lock, then reject stale expected revisions.
        var root=em.find(Organisation.class,new Organisation.Key(tenant,organisation),LockModeType.PESSIMISTIC_WRITE);
        if(root==null || root.currentRevision!=expectedRevision) return Optional.empty();
        root.currentRevision=Math.addExact(root.currentRevision,1);
        return Optional.of(append(root,actor,facts));
    }

    @Transactional(readOnly=true)
    public Optional<Draft> current(UUID tenant,UUID organisation) {
        var root=em.find(Organisation.class,new Organisation.Key(tenant,organisation));
        return root==null?Optional.empty():revision(tenant,organisation,root.currentRevision);
    }

    @Transactional(readOnly=true)
    public Optional<Draft> revision(UUID tenant,UUID organisation,long revision) {
        return Optional.ofNullable(em.find(OrganisationProfileRevision.class,
                new OrganisationProfileRevision.Key(tenant,organisation,revision))).map(OrganisationProfileService::snapshot);
    }

    private Draft append(Organisation root,UUID actor,Facts facts) {
        var revision=new OrganisationProfileRevision(root.tenantId,root.id,root.currentRevision,actor,facts);
        em.persist(revision);
        em.flush();
        return snapshot(revision);
    }
    private static Draft snapshot(OrganisationProfileRevision r) {
        return new Draft(r.tenantId,r.organisationId,r.revision,
                new Facts(r.legalName,r.registrationId,r.jurisdiction,r.entityType),r.createdBy,r.createdAt);
    }
}
