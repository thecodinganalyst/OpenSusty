# UX-03 — Information architecture and screen registry

Design baseline for incremental prototype. See [role journeys](../journeys/role-journeys.md), [discovery](../discovery-baseline.md) and [prototype architecture](../../../prototype/README.md). Route IDs are stable mock catalogue IDs, not production API paths. Users select tenant and reporting cycle before scoped work; platform admins have platform context only. Returning users land on their task or review queue.

| Screen ID / route | Purpose | Roles (illustrative; scope still required) | Key states / features |
|---|---|---|---|
| S01 / overview | Current cycle, next action, partial coverage | Coordinator | Empty / partial / completed; F02/07/11/12 |
| S02 / onboarding | Profile/cycle, voluntary goal, applicability | Coordinator | Unresolved / draft / confirmed / revision changes; F02/03 |
| S03 / plan | Framework gaps, boundaries, materiality and sources | Coordinator | Unsupported / missing evidence / screening; F04–06/13 |
| S04 / tasks | Assigned requests and due periods | Contributor, coordinator | Empty / assigned / overdue / returned; F07 |
| S05 / submit | Electricity record, unit, evidence and revision | Contributor | Draft / missing / zero / invalid / submitted; F07/08/09 |
| S06 / review | Review exact submitted revision | Reviewer | Queue empty / changes requested / stale / denied; F14/15 |
| S07 / emissions | Partial recorded totals and method lineage | Coordinator, reviewer, management approver, assurance | Failed / partial / approved / stale; F10–13 |
| S07b / factors | Standalone factor library; calculation factors default, source register, imports, edition history/review, comparison and matching submenus | Coordinator, reviewer, management approver, assurance | Preview / imported / duplicate / blocked / read-only; F10 |
| S07a / approval | Pinned calculation review and management approval | Coordinator, reviewer, management approver | Submitted / returned / approved sample / revoked / invalidated; F14/15 |\n| S08 / disclosures | Coverage gaps and appendix release | Coordinator, management approver, publisher | Draft / approved / published / correction; F16–18 |
| S09 / audit | Evidence index and immutable report lineage | Assurance practitioner | Read only / expired / denied; F15/17 |
| S10 / report | Scoped release summary | Viewer | Unpublished / published / corrected; F16–18 |
| S11 / administration | User, membership and invitation management | Tenant admin | Pending / expired / revoked / last admin; F01 |
| S12 / platform | Tenant provisioning and initial invite | Platform admin | Empty / pending / duplicate / denied; F01 |
| S13 / catalogue | Demo-only screen index with access status | All personas | Available or unavailable by persona; not production navigation |

The incremental preview implements overview, organisation setup (UX-05), reporting plan (UX-06), tasks, submit, review, emissions, calculation approvals, disclosures, evidence & audit, released reports and catalogue with synthetic state; remaining route entries are clearly labelled design previews, not production features. [UX-05](../screens/ux-05-onboarding.md) maps the S02 sign-in, invitation, workspace, profile/period, applicability and review substeps; [UX-06](../screens/ux-06-reporting-plan.md) maps the S01/S03 dashboard, checklist, screening, boundary and gap register; [UX-07](../screens/ux-07-data-collection.md) expands S04–06 with scoped assignments, submissions, evidence and P1 staging; [UX-08](../screens/ux-08-emissions.md) expands S07 with versioned factors, run history, separate methods, failed/blocked states and Scope 3 screening; [UX-09](../screens/ux-09-review-approval-audit.md) expands S06 and S09 and adds S07a calculation approval; [UX-10](../screens/ux-10-disclosures.md) expands S08–10 with coverage, separate disclosure approval and publishing, immutable sample releases, corrections and next-cycle proposals; UX-11 elaborates screens, route guards, exact actions and validation, with UX-12 integrating. Deep links to unavailable screens display a neutral denied page without leaking records; demo reset restores initial fixture. Use semantic navigation, focusable links/buttons, text statuses, labelled form fields, visible scope and accessible layout that stacks on narrow viewports. No credentials, real uploads, local storage, network API or authentication. Screen catalogue is a development review convenience, not a bypass.

## Validation

Task probes: coordinator identifies missing December and unresolved applicability; contributor submits an explicit quantity or zero with synthetic evidence; reviewer approves only submitted revision; coordinator sees changed coverage; role change denies unauthorized deep link; platform admin cannot see tenant details; reset restores fixture. Validate mobile and desktop, keyboard/focus and reload/reset behavior. Future screens retain full alternate states as specified in UX-02; no production acceptance claimed.
