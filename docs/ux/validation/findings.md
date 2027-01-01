# Prototype usability findings

## U-01: Undecided reporting objective led to a dead end on mobile

- Owner walkthrough, 19 December 2026, public v0.9. Observed: with the reporting objective set to “Not decided,” Applicability showed a primary action for the voluntary path. Tapping it produced an error pointing back to an unspecified earlier control. The owner reported getting stuck.
- Remediation: explain both next steps before interaction. “Change reporting objective” returns to the profile and focuses the objective field. “Save draft and exit” preserves the undecided option; no silent change or claim about legal obligations. The voluntary review action appears only when eligible.
- Automated retest: 320px onboarding browser regression covers the message, save/resume, keyboard focus and voluntary review with obligations still unresolved.
- Owner baseline acceptance recorded 2027-01-01 SGT; separate unaided task retest not observed. See #121. No private screenshot or real company information stored here.

## U-02: Financial amounts could not be entered

The owner expected editable revenue and asset amounts rather than pre-filled sample-evidence choices. Replace both with fictional SGD inputs and a separate unknown option. Zero is valid, not missing. The amounts are not evidence, do not leave the session, and cannot turn the unresolved applicability state into a legal determination. Retest with unknown revenue and a zero or decimal asset amount; confirm both the displayed basis and unresolved status. Owner retest pending.

## U-03: Reporting objectives were limited to a voluntary inventory

Support multiple reporting reasons with an Other option and undecided drafts. A selected regulatory reason is user intent, not a finding that a law applies. Owner retest pending.

## U-04: Revenue and asset amount readability

Owner requested thousands separators in both editable SGD amounts. Format valid values for display on blur and restore ungrouped digits on focus, without changing stored facts or revision solely for display. Preserve malformed values for validation and unknown vs zero. Owner also asked whether high financial amounts should select a reporting objective; discussion only, no automatic statutory classification or objective changes authorized. Owner retest pending.

## U-05: Guided materiality questions and annual reassessment

Owner accepted guided topic-specific questions and requested annual review support. Prototype distinguishes impact and financial questions, explains suggestions without automatic dispositions, and retains previous-year draft responses read-only while requiring fresh current-year evidence/proposals. At initial delivery annual rollover was confined to the materiality demo; superseded by U-14 (#165), still no real data. Owner retest pending, #121.

## U-06: Plain-language outcomes and detailed assessment preview

Owner asked what impact and disposition meant and accepted clearer labels, detailed assessment and independent review. Both lens-specific forms require sample consultation, evidence and rationale, explicit proposed outcome, and a current assigned reviewer confirmation or return. Confirmations are demo-only; legal and inventory gaps remain; historical annual reviews keep all snapshots. Individual owner retest not observed; UX-13 baseline accepted 2027-01-01 SGT.

## U-07: Supporting evidence selector was unclear

Owner screenshot showed a placeholder dropdown with “Sample preliminary note” / “Missing — unresolved.” Replace with explanation, selectable reusable evidence metadata and fictional category/title creation. Show preliminary support status, reuse links in detailed assessment, permit investigation without evidence, block low relevance and sample decision submission until minimum evidence gates are met. Retest on mobile using sample metadata, missing evidence and annual archive. Owner retest pending.

## U-08: Boundary and source register needed a guided configuration journey

Owner accepted separating reusable entity/facility metadata from yearly boundary review. Add/edit structure, choose inclusion/control/rationale, guided yes/no/unknown source identification, editable candidate data owner and frequency, explicit proposal snapshot and derived collection suggestions, annual reset with history. Actual calculation fixture remains independent; incomplete and unsupported sources cannot be excluded. Owner retest pending.

## U-09: Classification text fields were too open-ended

Owner requested dropdowns for entity ownership and control, facility kind and arrangement. Define shared controlled options, including Unknown and Other, validate them in the boundary transition, and retest add/edit and annual history. Preserve independent control, inclusion, source screening and review decisions. Owner retest pending.

## U-10: Equipment presence was confused with confirmed leakage

Owner accepted potential-source screening, separate equipment and refrigerant record status, and a planning-to-collection evidence handoff. Rename the source; no recorded leakage does not establish zero emissions; Scope 1 is conditional on control/boundary. Test office fridge/air-conditioning, no recorded leak, invalid options, stale task invalidation and annual archival/reset. Owner retest pending. No practitioner or production approval implied.

## U-11: Facility save appeared unavailable

Owner reported inability to add facilities. Live prototype reproduced disabled save after entering a facility name with no parent chosen; selecting the legal entity enabled save and added a fictional site. Improve default when unambiguous, direct per-entity creation, focus and missing-field guidance. Test multiple sites, explicit parent for multiple entities, invalid parent rejection, Unknown classifications and no automatic inclusion. Owner retest pending.

## U-12: First-time reporter could not follow the workflow

Owner approved end-to-end redesign. First increment adds guided six-step plan, onboarding and overview handoff, revision-bound request generation and contributor/reviewer evidence workflow; distinguish gap destinations and explicit residual gaps. At initial delivery the remaining UX included facility/source navigation, precise remediation links, Scope 3 category decisions, disclosure mapping, generated evidence quantities and calculation integration, production cycle model. Follow-ups below reconcile this historical list. Owner retest pending; no practitioner/production approval.

### U-12b follow-up

Add functional 15-category preliminary screening and historical context reset; gap opens the first unresolved category or materiality topic. Owner retest pending. Exact facility/source deep links subsequently addressed in U-12c; verified disclosure mappings remain production/research work. All decisions candidate-only.


### U-12c: Exact facility and source gap actions (#162)
Direct facility inclusion/activity links, thermal/process status and exact field focus. No unsupported method treated as exclusion. Browser regression on main; separate owner retest not observed.

## U-13a/b: Collection planning and evidence entry (#163)
The owner asked what collection plan does and requested continuation. Counts, assignment/frequency/due dates, suggested contributor, source-specific guidance and generated request form metadata (quantity, basis, evidence, review rationale). Candidate plans remain revision-bound. Browser regression and 2027-01-01 live walkthrough verified generation of 36 sample requests across electricity, stationary fuel and refrigeration/air-conditioning; one electricity submission reviewed. A separate target-user test not observed.

## U-13c: Collected activity calculation (#164)
Illustrate only reviewed eligible electricity/stationary diesel on the sample operational-control FY2026 path. Pin activity, evidence, review and factor version; missing/unsupported remain uncalculated. Live walkthrough verified 1,000 kWh × fictional 0.4 kgCO₂e/kWh ÷ 1,000 = 0.400 tCO₂e, 35 of 36 requests not calculated. Fixed inventory and approval/disclosure remain distinct. See U-18 for remaining connection gap. Automated regression and owner direction to proceed, not proof of full owner task retest.

## U-14: Shared annual reporting cycle (#165)
One confirmed calendar-year rollover; new-year profile, materiality, boundary, scope screening and generated requests share context; earlier request/run/decision snapshots retained read-only. FY2026 seeded calculations cannot be extrapolated; later-year calculations and releases blocked. Automated rollover regression. No separate owner retest recorded.

## U-15: Standalone emission factor menu (#166)
Owner requested independent menu, source import and versioning. Fictional publisher releases are previewed, appended and deduplicated; prior factor snapshots unchanged; reference-only Singapore sources. Existing synthetic calculation fixtures only usable. No production factor dataset approval.

## U-16: Factor intake, validation and review (#167)
Owner approved recommendations and subsequently said “Validated” before requesting submenus. Local fictional CSV/Excel-exported TSV/CSV, mapping, validation, immutable candidate edition, comparison, separate sample review and exact matching. Native XLSX and production activation deferred. Owner feedback confirms this increment; not a formal acceptance of all prototype tasks or any real methodology.

## U-17: Short factor submenus (#168)
Owner requested different submenus and calculation factors as landing. Implemented seven focused sections, mobile compact selector, draft retention within screen, role-limited imports. Live landing verified 2027-01-01 and 320/375px regression passed. No distinct post-change owner retest observed; owner subsequently requested next step and final reconciliation.

## U-18: Generated-data calculation versus fixed sample release (technical walkthrough, 2027-01-01)
The generated-data illustration correctly labels itself separate from the FY2026 fixed inventory. After creating Collected-data manifest Run 1 (0.400 tCO₂e), clicking Calculation approvals showed “Latest calculation: Run 1” without explicitly naming the fixed seeded run on that landing. The same run ordinal can confuse a first-time reporter. The seeded approval and appendix are intentionally independent; the independently reset live release proved only the fixed sample path (6.70 tCO₂e recorded location combined, 11/12 electricity months). No miscalculated or published real report observed. High-priority clarity/integration gap: clarify fixed vs generated lineage in the approval/disclosure screens and deliver one continuous generated-data → approved inventory → release path under #63/#65/#66/#67/#69/#70 when prerequisites permit. Owner authorized the targeted clarification in PR #146. The prototype now distinguishes the Fixed sample calculation tab, fixed sample manifests, submit/review packet, sample disclosure and released appendix from collected-data runs. The approval-to-calculation shortcut specifically opens the fixed sample tab, and the collected tab explicitly says it cannot feed approval or disclosure. The 375px guided-plan regression now checks independently numbered runs, pinned fixed-sample amounts, direct return navigation and the unapproved disclosure gate. Verification evidence is recorded on the PR, not inferred from source. U-18 clarity verified by exact-head CI on `66f4532f47599cbba575ab6b2d3c39d7c476832c`; owner accepted bounded baseline and authorized application resumption on 2027-01-01 SGT. Actual integration remains deliberately deferred to the listed production issues. No unassisted individual retest inferred.

## U-19: Collection request register becomes long (technical walkthrough, 2027-01-01)
A three-source monthly proposal generated 36 request rows; current status filtering is useful, but the contributor sees many expanded forms even for one January submission. No task completion failure observed; scaling/usability risk for multi-site operations. Recommend facility/source/period filtering, compact one-request detail and pagination in existing #63 (not a duplicate issue); no new prototype work required unless owner considers this a baseline blocker.

See [baseline acceptance record](baseline-acceptance-2027-01-01.md) for evidence levels, remaining gates and owner decision.
