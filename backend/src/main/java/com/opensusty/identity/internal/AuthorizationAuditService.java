package com.opensusty.identity.internal;

import java.util.UUID;
import org.springframework.stereotype.Service;
import static com.opensusty.identity.internal.ResourceAuthorizationPolicy.*;

/** No unguarded list or export; individual successful report decisions only. */
@Service
class AuthorizationAuditService {
    private final ResourceAuthorization guard;
    private final AuthorizationAuditReader reader;

    AuthorizationAuditService(ResourceAuthorization guard, AuthorizationAuditReader reader) {
        this.guard=guard;
        this.reader=reader;
    }

    ResourceAuthorization.Result<AuthorizationAuditReader.Entry> readReportDecision(
            UUID tenant, UUID connection, String token, UUID event) {
        return guard.execute(tenant,connection,token,Kind.AUTHORIZATION_AUDIT,event,Action.READ_AUDIT,
                resolved -> reader.findReportDecision(resolved.tenant(),resolved.resource())
                        .filter(e->resolved.scopeId().equals(e.report())).orElseThrow());
    }
}
