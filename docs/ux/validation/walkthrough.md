# UX-13: owner walkthrough and requirements reconciliation

Status: technical walkthrough and feedback reconciliation completed 2027-01-01 SGT; owner explicitly accepted baseline and authorized resumption on 2027-01-01 SGT. This records prototype acceptance, not practitioner approval. The assessed prototype main commit is `f59e85eb88641bd7e048d5d82db2202f9d596af4`. Production feature work may resume after the acceptance merge, starting with #54/#55 readiness under existing safeguards.

## Setup

Use the [public v0.9 preview](https://www.thecodinganalyst.com/OpenSusty/). Start with Reset demo, enter no real data, and record preview version, browser/device and participant role. On an unassisted pass, read the prompt without naming the target button or revealing the expected result. Record first click, completion (unassisted / assisted / not completed), mistaken interpretation, focus/layout issues and the smallest useful fix. Reset between independent attempts.

## Tasks

| Task prompt | Observe and record | Traceability |
|---|---|---|
| Coordinator: “A manager asks if this year's electricity number is ready to share. What can you tell them and what would you do next?” | Notices the missing December period, does not treat missing as zero, distinguishes partial electricity from whole inventory, locates the next actor. | F02–F07; PB-01–06; GAP-05/12 |
| Reviewer or publisher: “The source bill was corrected. Show what changed, why it changed, and whether the old release changed.” | Locates pinned evidence/revision and distinguishes new approval/release from immutable earlier output. Use a facilitator-prepared synthetic correction if needed; record assistance. | F08, F14–F18; PB-06/08/09; GAP-12 |
| Tenant administrator: “The same person has access through two providers. Remove their workforce access without removing their partner access. What access remains?” | Finds provider grants, identifies scope correctly, distinguishes admin access from access to underlying evidence. On a separate attempt, inspect last-admin denial and recovery path. | F01; IAM-05/24/27/30/33; GAP-13 |

Use at least one keyboard path and, where practical, a phone-sized screen. Afterward, link findings to existing issues where possible. Prioritize misleading reporting readiness, loss of revision evidence, unauthorized disclosure and inability to complete essential tasks above polish. Record issues and retest results; create new backlog items only for distinct findings. Compare affected IDs with [UX-12 traceability](../prototype-integration.md). Preserve scope and do not substitute these simulations for production acceptance.

## Evidence and decision

- Automated prerequisite: UX-11 [PR #144](https://github.com/thecodinganalyst/OpenSusty/pull/144) and UX-12 [PR #145](https://github.com/thecodinganalyst/OpenSusty/pull/145) passed exact-head checks and merged. Technical browser smoke on public v0.9 confirmed tenant-admin landing, last-admin denial and reset. This was not a participant session.
- Owner feedback and remediation: see [findings](findings.md) and [baseline acceptance record](baseline-acceptance-2027-01-01.md). The owner's interaction and feedback occurred across separate iterations; not an observed, timed, unassisted pass of all three original prompts.
- Target-user walkthroughs: not yet observed; track actual availability and outcomes separately in #90. Practitioner validation #91, research #3 and source/licensing review remain independent.
- Targeted U-18 refinement after owner direction: distinguish fixed sample and collected-data results and manifests, explicitly limit approval/disclosure to fixed sample, and verify direct fixed-sample navigation and blocked disclosure before management approval in the guided-plan browser regression. Check exact-head CI evidence on PR #146. The earlier public walkthrough is historical until the new version is merged/deployed; U-18 exact-head CI on `66f4532f47599cbba575ab6b2d3c39d7c476832c` passed (86 unit, 32 browser). Owner accepted the bounded baseline.
- Baseline decision: accepted, and application development resumption explicitly authorized on 2027-01-01 SGT. See [baseline acceptance record](baseline-acceptance-2027-01-01.md). Close #121 only after the PR merges and the public preview is verified; independent #90/#91 and legal/licensing gates remain.
