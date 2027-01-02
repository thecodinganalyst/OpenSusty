package com.opensusty.identity.internal;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static com.opensusty.identity.internal.ResourceAuthorizationPolicy.*;

class AuthorizationAuditPolicyTest {
    @Test void deniesIfNoUniqueReportOwnerExists() {
        UUID tenant=UUID.randomUUID(), event=UUID.randomUUID(), report=UUID.randomUUID(), actor=UUID.randomUUID();
        var login=new AuthorizationEvaluator.Login(tenant,actor,UUID.randomUUID(),UUID.randomUUID());
        var reader=mock(AuthorizationAuditReader.class);
        @SuppressWarnings("unchecked")
        ObjectProvider<ResourceAuthorizationPolicy> owners=mock(ObjectProvider.class);
        var policy=new AuthorizationAuditPolicy(reader,owners);
        when(reader.findReportDecision(tenant,event)).thenReturn(Optional.of(
                new AuthorizationAuditReader.Entry(event,actor,report,"READ_REPORT",Instant.now())));
        when(owners.stream()).thenReturn(Stream.empty());
        assertTrue(policy.resolve(login,event,Action.READ_AUDIT).isEmpty());
        var first=mock(ResourceAuthorizationPolicy.class);
        var second=mock(ResourceAuthorizationPolicy.class);
        when(first.kind()).thenReturn(Kind.REPORT);
        when(second.kind()).thenReturn(Kind.REPORT);
        when(owners.stream()).thenReturn(Stream.of(first,second));
        assertTrue(policy.resolve(login,event,Action.READ_AUDIT).isEmpty());
        verify(first,never()).resolve(any(),any(),any());
        when(owners.stream()).thenReturn(Stream.of(first));
        when(first.resolve(login,report,Action.READ_REPORT)).thenReturn(Optional.of(
                new Resolved(UUID.randomUUID(),report,Scope.RESOURCE,report)));
        assertTrue(policy.resolve(login,event,Action.READ_AUDIT).isEmpty());
    }
}
