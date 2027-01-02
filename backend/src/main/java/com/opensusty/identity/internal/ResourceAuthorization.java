package com.opensusty.identity.internal;

import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import org.springframework.stereotype.Service;
import org.springframework.transaction.TransactionStatus;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionTemplate;
import static com.opensusty.identity.internal.ResourceAuthorizationPolicy.*;

/**
 * Internal transaction boundary. Only trusted owning-context operations may call
 * this service; no HTTP adapter exists. Operations must use the resolved tenant
 * and resource and perform only transactional database work, never external I/O.
 * Positive audit and mutation commit atomically; denied/failed decisions are
 * recorded in a fresh transaction after rollback. No reusable permission ticket.
 */
@Service
class ResourceAuthorization {
    enum Outcome { ALLOWED, DENIED }
    record Result<T>(UUID correlation, Outcome outcome, Optional<T> value) {}

    private final VerifiedLoginService logins;
    private final AuthorizationPath path;
    private final List<ResourceAuthorizationPolicy> policies;
    private final AuthorizationAuditWriter audit;
    private final TransactionTemplate tx;

    ResourceAuthorization(VerifiedLoginService logins, AuthorizationPath path,
                          List<ResourceAuthorizationPolicy> policies, AuthorizationAuditWriter audit,
                          TransactionTemplate tx) {
        this.logins = logins;
        this.path = path;
        this.policies = List.copyOf(policies);
        this.audit = audit;
        this.tx = tx;
    }

    <T> Result<T> execute(UUID tenant, UUID connection, String token, Kind kind, UUID resource,
                          Action action, Function<Resolved, T> operation) {
        // Joining an arbitrary outer transaction could expose results before commit
        // or lose denial audit on rollback. Call from a nontransactional boundary.
        if (TransactionSynchronizationManager.isActualTransactionActive())
            throw new IllegalStateException("Authorization must own its transaction");
        Attempt attempt = new Attempt(kind, action);
        Result<T> result;
        try {
            result = Objects.requireNonNull(tx.execute(status -> {
                if (tenant == null || connection == null || token == null || kind == null ||
                        resource == null || action == null || operation == null ||
                        !path.lockActiveTenant(tenant) || !path.lockConnection(tenant, connection))
                    return attempt.deny(status);
                var verified = logins.verify(tenant, connection, token);
                if (verified.isEmpty()) return attempt.deny(status);
                attempt.actor = verified.get();
                if (!path.lockIdentity(attempt.actor) || !stillVerified(attempt.actor, token)
                        || !supports(kind, action))
                    return attempt.deny(status);

                // Exactly one server-registered adapter per kind, never a caller-selected adapter.
                var candidates = policies.stream().filter(p -> p.kind() == kind).toList();
                if (candidates.size() != 1) return attempt.deny(status);
                var resolved = candidates.getFirst().resolve(attempt.actor, resource, action);
                if (resolved.isEmpty() || !validTarget(attempt.actor, kind, resource, resolved.get()))
                    return attempt.deny(status);
                Resolved target = resolved.get();
                attempt.target = target;
                var locked = path.lockGrants(attempt.actor, target);
                if (!stillVerified(attempt.actor, token) || !path.permits(attempt.actor, target, action, locked))
                    return attempt.deny(status);

                T value = Objects.requireNonNull(operation.apply(target), "Operation returned null");
                path.flushChanges();
                // Re-evaluate the locked grant and token immediately before the
                // transactional result is released. Owning context locks resources
                // and workflow state; legitimate operation transitions need not
                // satisfy the pre-transition workflow predicate again.
                if (!stillVerified(attempt.actor, token) || !path.permits(attempt.actor, target, action, locked)) {
                    return attempt.deny(status);
                }
                audit.append(attempt.event("ALLOWED"));
                return new Result<>(attempt.correlation, Outcome.ALLOWED, Optional.of(value));
            }));
        } catch (RuntimeException failure) {
            // No exception message, credentials or request payload enter the audit.
            recordOutside(attempt, "FAILED");
            throw failure;
        }
        if (result.outcome() == Outcome.DENIED) recordOutside(attempt, "DENIED");
        return result;
    }

    private boolean stillVerified(AuthorizationEvaluator.Login actor, String token) {
        return logins.verify(actor.tenant(), actor.connection(), token).filter(actor::equals).isPresent();
    }

    private static boolean supports(Kind kind, Action action) {
        return switch (kind) {
            case TENANT -> action == Action.MANAGE_MEMBERSHIP || action == Action.MANAGE_CONNECTION || action == Action.MANAGE_MAPPING;
            case LEGAL_ENTITY, FACILITY -> action == Action.CONFIGURE_REPORTING;
            case DATA_REQUEST -> action == Action.ASSIGN_REQUEST || action == Action.SUBMIT_REQUEST || action == Action.REVIEW_SUBMISSION;
            case REPORT -> action == Action.READ_REPORT || action == Action.APPROVE_REPORT || action == Action.PUBLISH_REPORT;
            case EVIDENCE -> action == Action.READ_EVIDENCE;
            case AUTHORIZATION_AUDIT -> action == Action.READ_AUDIT;
        };
    }

    private static boolean validTarget(AuthorizationEvaluator.Login actor, Kind kind, UUID requested, Resolved target) {
        if (target == null || !actor.tenant().equals(target.tenant()) || !requested.equals(target.resource())
                || target.scope() == null || target.scopeId() == null) return false;
        return switch (kind) {
            case TENANT -> target.scope() == Scope.TENANT && requested.equals(actor.tenant())
                    && requested.equals(target.scopeId());
            case LEGAL_ENTITY -> target.scope() == Scope.LEGAL_ENTITY && requested.equals(target.scopeId());
            case FACILITY -> target.scope() == Scope.FACILITY && requested.equals(target.scopeId());
            case REPORT -> target.scope() == Scope.RESOURCE && requested.equals(target.scopeId());
            // Audit adapter resolves the originating report scope, not a client-supplied scope.
            case AUTHORIZATION_AUDIT -> target.scope() == Scope.RESOURCE;
            case DATA_REQUEST, EVIDENCE -> target.scope() == Scope.LEGAL_ENTITY || target.scope() == Scope.FACILITY
                    || (target.scope() == Scope.RESOURCE && requested.equals(target.scopeId()));
        };
    }

    private void recordOutside(Attempt attempt, String outcome) {
        // The previous transaction has ended. If this write fails, fail closed
        // rather than returning a successful or silently unaudited decision.
        tx.executeWithoutResult(status -> audit.append(attempt.event(outcome)));
    }

    private static class Attempt {
        final UUID correlation = UUID.randomUUID();
        final Kind kind;
        final Action action;
        AuthorizationEvaluator.Login actor;
        Resolved target;
        Attempt(Kind kind, Action action) { this.kind = kind; this.action = action; }
        <T> Result<T> deny(TransactionStatus status) {
            status.setRollbackOnly();
            return new Result<>(correlation, Outcome.DENIED, Optional.empty());
        }
        AuthorizationAuditEvent event(String outcome) {
            return new AuthorizationAuditEvent(correlation, actor, kind, target, action, outcome);
        }
    }
}
