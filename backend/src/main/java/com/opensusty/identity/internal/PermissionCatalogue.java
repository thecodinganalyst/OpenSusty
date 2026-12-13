package com.opensusty.identity.internal;

import java.util.Set;

final class PermissionCatalogue {
    private PermissionCatalogue() {}
    static Set<String> permissions(String role) {
        if (role == null) return Set.of();
        return switch (role) {
            case "TENANT_ADMIN" -> Set.of("iam.membership.manage","iam.connection.manage","iam.mapping.manage");
            case "SUSTAINABILITY_COORDINATOR" -> Set.of("reporting.configure","request.assign","report.read");
            case "DATA_OWNER" -> Set.of("request.assign");
            case "CONTRIBUTOR" -> Set.of("request.submit");
            case "REVIEWER" -> Set.of("submission.review","evidence.read");
            case "APPROVER" -> Set.of("report.approve","report.read");
            case "PUBLISHER" -> Set.of("report.publish","report.read");
            case "ASSURANCE_PRACTITIONER" -> Set.of("evidence.read","audit.read","report.read");
            case "VIEWER" -> Set.of("report.read");
            default -> Set.of();
        };
    }
}
