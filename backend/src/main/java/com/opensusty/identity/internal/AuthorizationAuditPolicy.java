package com.opensusty.identity.internal;

import java.util.Optional;
import java.util.UUID;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Component;

/**
 * The persisted decision binds the originating report. The current report owning
 * context must independently approve access and lock its resource; no report
 * adapter means no audit read. No tenant-wide scope or hierarchy inheritance.
 */
@Component
class AuthorizationAuditPolicy implements ResourceAuthorizationPolicy {
    private final AuthorizationAuditReader reader;
    private final ObjectProvider<ResourceAuthorizationPolicy> policies;

    AuthorizationAuditPolicy(AuthorizationAuditReader reader, ObjectProvider<ResourceAuthorizationPolicy> policies) {
        this.reader=reader;
        this.policies=policies;
    }

    @Override public Kind kind() { return Kind.AUTHORIZATION_AUDIT; }

    @Override public Optional<Resolved> resolve(AuthorizationEvaluator.Login actor, UUID event, Action action) {
        if (action != Action.READ_AUDIT) return Optional.empty();
        var entry = reader.findReportDecision(actor.tenant(),event);
        if (entry.isEmpty()) return Optional.empty();
        UUID report = entry.get().report();
        var owners=policies.stream().filter(p->p.kind()==Kind.REPORT).toList();
        if (owners.size()!=1) return Optional.empty();
        return owners.getFirst().resolve(actor,report,Action.READ_REPORT)
                .filter(r->actor.tenant().equals(r.tenant()) && report.equals(r.resource())
                        && r.scope()==Scope.RESOURCE && report.equals(r.scopeId()))
                .map(r->new Resolved(actor.tenant(),event,Scope.RESOURCE,report));
    }
}
