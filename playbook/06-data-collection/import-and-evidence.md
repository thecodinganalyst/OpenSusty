# PB-06 — Spreadsheet import and evidence
Draft v0.1

## Import
Use versioned template with stable column IDs, request/source IDs, period, value, unit, basis and evidence reference. Provide examples and permitted units. Parse as data only; never execute macros or formulas. Reject unsupported/encrypted formats and enforce file/row limits. Stage upload, validate schema, parse locale-aware numbers/dates, preview row errors and duplicates, confirm import. MVP policy: atomic batch commit after all blocking errors resolved; warnings require acknowledgement. Idempotency key plus row identity prevents duplicate commits; same business key with changed content becomes proposed revision, not silent overwrite. Keep batch ID, uploader, template version, checksum, row provenance and outcome. Escape spreadsheet formula injection on exports.

## Evidence
Store metadata separately from private object content: tenant, evidence ID, original filename, content type, checksum, size, uploader, source date, access classification, scan status, retention class, linked record revisions. Quarantine until malware scan passes; reject unsafe content; short-lived authorized download links. Tenant and role checks on every access. Evidence can support several records without duplicating content; checksum is not proof of accuracy. Preserve original and link replacement versions. No public buckets or cross-tenant sharing. Avoid raw personal data where aggregates suffice.

## Review and retention
Evidence must cover claimed source and period; reviewer records adequacy and discrepancies. Restrict HR/commercial evidence to authorized roles. Retention and deletion policy configurable subject to legal hold; preserve necessary audit metadata, record deletion and impact on reproducibility. AI extraction is future optional assistance; untrusted file content cannot instruct the system, extracted values require confirmation.
