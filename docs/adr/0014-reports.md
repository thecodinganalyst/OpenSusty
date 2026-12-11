# ADR-0014: Report generation
Status: Accepted (direction; validation gates remain)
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
Owner accepted architectural direction 2026-12-11. Candidate components and validation gates remain open; no cloud provisioning authorized.
