# ADR-0014: Report generation
Status: Proposed
Date: 2026-12-11
Decision owner: project owner
## Context
Deterministic approved report snapshots, PDF and CSV.
## Options considered
Browser print; commercial renderer; server-side template renderer.
## Proposed decision
Server-side versioned HTML templates with candidate OpenHTMLtoPDF or compatible maintained renderer after license/security spike; CSV via established library with formula-injection mitigation. Pin template/renderer version and manifest; store released bytes/checksum privately.
## Consequences and tradeoffs
CSS/font support and accessibility limitations need prototype; no AI-generated authoritative numbers.
## Verification and rollout
Test semantic reproducibility, pagination, confidentiality, accessibility and large reports; no external URL fetch in renderer; evaluate alternative if PDF accessibility insufficient.
## Open questions
Human review required. Current versions, provider terms and pricing not verified; no implementation or provisioning authorized by this ADR alone.
