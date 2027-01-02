package com.opensusty.identity.internal;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;

class InvitationServiceTest {
    private final InvitationRepository repository = mock(InvitationRepository.class);
    private final VerifiedLoginService logins = mock(VerifiedLoginService.class);
    private final AuthorizationEvaluator authorization = mock(AuthorizationEvaluator.class);
    private final InvitationService service = new InvitationService(repository, logins, authorization);
    private final UUID tenant = UUID.randomUUID(), principal = UUID.randomUUID(),
        connection = UUID.randomUUID(), identity = UUID.randomUUID(), invitation = UUID.randomUUID();

    @BeforeEach void activeTenant() {
        when(repository.lockActiveTenant(tenant)).thenReturn(List.of(tenant));
    }

    @Test void rejectsSuspendedTenantBeforeVerifyingIdentity() {
        when(repository.lockActiveTenant(tenant)).thenReturn(List.of());
        assertFalse(service.accept(tenant, connection, "token", invitation));
        assertFalse(service.revoke(tenant, connection, "token", invitation));
        assertTrue(service.issue(tenant, connection, "token", principal, connection, identity, 24).isEmpty());
        verifyNoInteractions(logins, authorization);
    }

    private void verified() {
        when(repository.lockConnection(tenant, connection)).thenReturn(List.of(connection));
        when(repository.lockIdentity(tenant, connection, identity, principal)).thenReturn(List.of(identity));
        when(repository.lockInvitation(tenant, invitation)).thenReturn(List.of(invitation));
        when(repository.createAssignment(tenant, invitation)).thenReturn(1);
        when(repository.bindAssignment(tenant, invitation)).thenReturn(1);
        when(logins.verifyInvitation(tenant, connection, "token")).thenReturn(Optional.of(
            new AuthorizationEvaluator.Login(tenant, principal, connection, identity)));
        when(repository.lockMembership(tenant, principal)).thenReturn(List.of("INVITED"));
    }

    @Test void acceptsAndAuditsExactlyOnce() {
        verified();
        when(repository.accept(tenant, invitation, principal, connection, identity))
            .thenReturn(1, 0);
        when(repository.activate(tenant, principal)).thenReturn(1);
        when(repository.audit(any(), any(), any(), any(), any())).thenReturn(1);
        assertTrue(service.accept(tenant, connection, "token", invitation));
        assertFalse(service.accept(tenant, connection, "token", invitation));
        verify(repository, times(1)).createAssignment(tenant, invitation);
        verify(repository, times(1)).bindAssignment(tenant, invitation);
        verify(repository, times(1)).activate(tenant, principal);
        verify(repository, times(1)).audit(any(UUID.class), eq(tenant), eq(invitation), eq(principal), eq("ACCEPTED"));
    }

    @Test void rejectsUnverifiedIdentity() {
        when(repository.lockConnection(tenant, connection)).thenReturn(List.of(connection));
        when(logins.verifyInvitation(tenant, connection, "token")).thenReturn(Optional.empty());
        assertFalse(service.accept(tenant, connection, "token", invitation));
        verify(repository, never()).lockMembership(any(), any());
        verify(repository, never()).createAssignment(any(), any());
    }

    @Test void rejectsInactiveMembership() {
        verified();
        when(repository.lockMembership(tenant, principal)).thenReturn(List.of("SUSPENDED"));
        assertFalse(service.accept(tenant, connection, "token", invitation));
        verify(repository, never()).activate(any(), any());
    }

    @Test void rejectsUnmatchedOrExpiredInvitation() {
        verified();
        assertFalse(service.accept(tenant, connection, "token", invitation));
        verify(repository, never()).activate(any(), any());
        verify(repository, never()).audit(any(), any(), any(), any(), any());
    }

    @Test void rejectsUnauthorizedIssueAndRevoke() {
        when(repository.lockConnection(tenant, connection)).thenReturn(List.of(connection));
        when(logins.verify(tenant, connection, "token")).thenReturn(Optional.empty());
        assertTrue(service.issue(tenant, connection, "token", principal, connection, identity, 24).isEmpty());
        assertFalse(service.revoke(tenant, connection, "token", invitation));
        verify(repository, never()).issue(any(), any(), anyInt(), any(), any(), any(), any());
        verify(repository, never()).revoke(any(), any());
    }

    @Test void failsTransactionWhenActivationFails() {
        verified();
        when(repository.accept(tenant, invitation, principal, connection, identity)).thenReturn(1);
        assertThrows(IllegalStateException.class, () -> service.accept(tenant, connection, "token", invitation));
        verify(repository, never()).audit(any(), any(), any(), any(), any());
    }
}
