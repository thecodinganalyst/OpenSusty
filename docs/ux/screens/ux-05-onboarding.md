# UX-05 — Sign-in, invitation and guided organisation onboarding

Candidate interactive wireframes, v0.3, 2026-12-18. [Prototype](https://www.thecodinganalyst.com/OpenSusty/#onboarding), [UX-02 journeys](../journeys/role-journeys.md), [UX-03 registry](../information-architecture/navigation.md), [UX-04 visual system](../design-system/README.md). F01–F03, PB-01–02, #53–57. The owner can test these layouts on the existing public prototype; no production authorization or regulatory logic is added.

## Entry and layout

The permanent preview role control is a usability tool, not an authentication service. Select Coordinator and Organisation setup from the navigation or Start organisation setup from the dashboard. S02 contains the following substeps under the stable #onboarding route; other personas cannot open the route. No actual login, issuer, accounts, tokens, invitation links, email addresses, uploads, persistence or network APIs. Production authentication and tenant selection precede scoped routes; this is a separate walkthrough launched from a seeded demo so earlier role journeys remain testable. The coordinator is the invited user; tenant/platform administrator provisioning and recovery controls remain UX-11. Fixed fictional Meridian Example Pte Ltd, private Singapore company, FY2026 (1 Jan–31 Dec) match the existing fixture. Do not allow changing the cycle or organisation and silently reusing FY2026 activity records. Actual multi-cycle/profile editing and scope selection will require validated designs and implementation.

| Subscreen | Wireframe and task | Allowed action and status | Alternate state / exit |
|---|---|---|---|
| S02a Sign in | Step indicator; sample organisation identity provider card; explicit simulated identity | Continue with demo identity; no credential fields | Expired session: neutral error, retry sign-in. No issuer discovery or account linking |
| S02b Invitation | Sample tenant and coordinator role; identity/membership explanation | Accept sample invitation | Expired invitation: contact inviting admin; no resend or self-grant in this preview |
| S02c Workspace | Accessible sample workspace card; unavailable example without organisation details | Open Meridian workspace | Try inaccessible workspace shows generic denial, no name, metadata, role or records |
| S02d Profile & period | Review fixed entity, jurisdiction and exact dates; fictional amounts and multi-select objectives | Unknown vs fictional sample revenue/assets; one or more reporting reasons, Other, or undecided; review applicability, save & exit | Missing stays unknown; changed fact increments revision; no real values or alternate-period data |
| S02e Applicability | Unresolved status; facts, review needs and source/edition review warning; user-selected reporting reasons | Record a mock review request for selected reasons, or edit/save | Undecided can save without selecting a reason; retain input and state; no required-now, exemption or outside-scope output |
| S02f Review & next steps | Unresolved + recorded sample review; current facts and revision history | Return to overview or edit facts | Changes reopen review, history retained; no final obligation, sign-off or legal decision |

Step indicator is text labelled, not a navigation bypass; keyboard focus moves to the next subheading. Native controls with labels, clear error message and existing focus rings. On desktop a single-column card and two-column facts grid provide clear hierarchy; at narrow widths the step list wraps and facts/actions stack. No external images/fonts; no real company data or credentials. Interactive screens also describe unavailable/disallowed states. No need to implement production auth for usability testing.

## Data and transitions

Code: [setup model](../../../prototype/src/onboarding-model.ts), [screen](../../../prototype/src/onboarding.tsx). The same approved synthetic fixture continues to supply all downstream emissions; sample profile data is not an input to calculation or regulatory rules. Identity, invitation and workspace validity are deterministic buttons, not credential parameters. The model rejects non-coordinator and out-of-order transitions. In a production implementation server-side verification, scope, active membership and audit remain mandatory; UI checks are not security.

Profile revision starts at 1; each material change increments it. Unchanged values do not increment it. Draft save records revision and returns to overview; resume opens current in-memory step. Navigation preserves current edits in the same demo session; no persistent storage. Reset or refresh clears draft, history and sample state. Review request records immutable copy of facts and revision, always UNRESOLVED; editing creates a new revision and explicitly reopens status. A subsequent request preserves the earlier version. No actual approval, legal outcome, filing or reviewer assignment is implied. No real request is transmitted. Profile setup does not block the existing seeded data demo.

## Traceability and research gates

The [source-checked Singapore research](../../../knowledge/frameworks/singapore-initial-review.md) and [candidate decision table](../../../playbook/02-framework-selection/singapore-decision-table.md) remain research/planning material; #94 source research does not authorize runtime use and #91 practitioner/legal gate remains. See [ON scenarios](../../../playbook/examples/onboarding-acceptance.md) and [IAM scenarios](../../iam/acceptance.md). Review inputs (source edition, dated evidence, basis, as-of date and reviewer) will need formal approved rule and evidence model before production. This screen explicitly declines all statutory threshold calculations: fictional amounts merely exercise changed-fact states.

| Scenario family | Coverage here | Future design/implementation boundary |
|---|---|---|
| IAM-01–04 | Successful, expired, neutral denied sample entry, verified binding explained | Actual OIDC, issuer/audience, token and same-email linking validation |
| IAM-05–07, 17, 24 | Denied onboarding for non-coordinator, no cross-tenant details; no implicit elevation | Resource assignments, reviewer independence, credential isolation, last-admin recovery |
| IAM-27, 32–35 | Sample provider and verified active invitation/membership semantics | Multi-provider UI, suspension, source-specific roles, SCIM reconciliation and disabled connections |
| IAM-36–37 | No access from out-of-scope persona; explicit tenant and fixed cycle | Entity-scoped contributor/reviewer and report release permissions |
| ON-01, 04, 05 | Unknown facts, voluntary path, no exemption | Actual dated statutory evidence, parent scope/coverage |
| ON-02, 03, 06–10, 14 | Always unresolved; no automated thresholds, cohorts or timing | Approved rule editions, accounting basis, historic listing and transition/assurance review |
| ON-11, 13 | No supported compliance claim; review needs visible | Unsupported jurisdiction, disclosure gaps and scope review |
| ON-12 | Revision increment, reopened review and immutable prior snapshot | Production versioned profile and decision lifecycle |

## Validation

- [Unit tests](../../../prototype/src/onboarding-model.test.ts): blocked persona/stage, expired/inaccessible paths, save, unknown/sample facts, immutable revision history, undecided objective.
- [Browser tests](../../../prototype/tests/onboarding.spec.ts): path failures and success, focus, denied deep link, draft resume, changed facts and reset, narrow 320px layout.
- Existing contributor/reviewer/coverage/role tests remain required. Specific real authentication, statutory dates, practitioner review, actual accessibility testing and production release acceptance remain open (UX-13, #91 and implementation backlog).

### Financial amount readability (U-04)

Revenue and assets display comma-separated thousands when not focused; focus exposes the ungrouped digits for predictable editing/caret behavior. Preserve decimal precision, missing/invalid/zero distinctions, and existing draft revision on display-only formatting. No objective is automatically selected based on either amount; regulatory applicability stays unresolved. Mobile browser regression retests both fields, revision and undecided status.
