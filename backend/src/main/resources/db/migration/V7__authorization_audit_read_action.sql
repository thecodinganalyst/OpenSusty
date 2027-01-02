-- Extend the decision audit vocabulary for scoped assurance reads; no existing rows changed.
ALTER TABLE opensusty.authorization_audit
    DROP CONSTRAINT authorization_audit_resource_kind_check,
    ADD CONSTRAINT authorization_audit_resource_kind_check CHECK (resource_kind IN
        ('UNKNOWN','TENANT','LEGAL_ENTITY','FACILITY','DATA_REQUEST','REPORT','EVIDENCE','AUTHORIZATION_AUDIT')),
    DROP CONSTRAINT authorization_audit_action_check,
    ADD CONSTRAINT authorization_audit_action_check CHECK (action IN
        ('UNKNOWN','MANAGE_MEMBERSHIP','MANAGE_CONNECTION','MANAGE_MAPPING','CONFIGURE_REPORTING',
         'ASSIGN_REQUEST','SUBMIT_REQUEST','REVIEW_SUBMISSION','READ_EVIDENCE','READ_REPORT',
         'APPROVE_REPORT','PUBLISH_REPORT','READ_AUDIT'));
