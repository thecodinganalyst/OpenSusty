package com.opensusty.identity.internal;

import java.util.Optional;
import java.util.UUID;

/**
 * Trusted owning-context adapter. A candidate is not an authorization decision.
 * Resolve the resource from persisted state within the actor's tenant, enforce
 * assignment/workflow/segregation and lock the relevant rows through the
 * surrounding transaction. Do not accept a client's scope or "allowed" flag.
 * Missing, duplicate, unsupported or denied resources return empty.
 */
interface ResourceAuthorizationPolicy {
    enum Kind { TENANT, LEGAL_ENTITY, FACILITY, DATA_REQUEST, REPORT, EVIDENCE, AUTHORIZATION_AUDIT }
    enum Scope { TENANT, LEGAL_ENTITY, FACILITY, RESOURCE }
    enum Action {
        MANAGE_MEMBERSHIP("iam.membership.manage"),
        MANAGE_CONNECTION("iam.connection.manage"),
        MANAGE_MAPPING("iam.mapping.manage"),
        CONFIGURE_REPORTING("reporting.configure"),
        ASSIGN_REQUEST("request.assign"),
        SUBMIT_REQUEST("request.submit"),
        REVIEW_SUBMISSION("submission.review"),
        READ_EVIDENCE("evidence.read"),
        READ_AUDIT("audit.read"),
        READ_REPORT("report.read"),
        APPROVE_REPORT("report.approve"),
        PUBLISH_REPORT("report.publish");

        final String permission;
        Action(String permission) { this.permission = permission; }
    }

    record Resolved(UUID tenant, UUID resource, Scope scope, UUID scopeId) {}

    Kind kind();

    Optional<Resolved> resolve(AuthorizationEvaluator.Login actor, UUID resource, Action action);
}
