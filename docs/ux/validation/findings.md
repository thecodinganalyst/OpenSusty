# Prototype usability findings

## U-01: Undecided reporting objective led to a dead end on mobile

- Owner walkthrough, 19 December 2026, public v0.9. Observed: with the reporting objective set to “Not decided,” Applicability showed a primary action for the voluntary path. Tapping it produced an error pointing back to an unspecified earlier control. The owner reported getting stuck.
- Remediation: explain both next steps before interaction. “Change reporting objective” returns to the profile and focuses the objective field. “Save draft and exit” preserves the undecided option; no silent change or claim about legal obligations. The voluntary review action appears only when eligible.
- Automated retest: 320px onboarding browser regression covers the message, save/resume, keyboard focus and voluntary review with obligations still unresolved.
- Owner retest and overall prototype acceptance: pending; see #121. No private screenshot or real company information stored here.

## U-02: Financial amounts could not be entered

The owner expected editable revenue and asset amounts rather than pre-filled sample-evidence choices. Replace both with fictional SGD inputs and a separate unknown option. Zero is valid, not missing. The amounts are not evidence, do not leave the session, and cannot turn the unresolved applicability state into a legal determination. Retest with unknown revenue and a zero or decimal asset amount; confirm both the displayed basis and unresolved status. Owner retest pending.

## U-03: Reporting objectives were limited to a voluntary inventory

Support multiple reporting reasons with an Other option and undecided drafts. A selected regulatory reason is user intent, not a finding that a law applies. Owner retest pending.

## U-04: Revenue and asset amount readability

Owner requested thousands separators in both editable SGD amounts. Format valid values for display on blur and restore ungrouped digits on focus, without changing stored facts or revision solely for display. Preserve malformed values for validation and unknown vs zero. Owner also asked whether high financial amounts should select a reporting objective; discussion only, no automatic statutory classification or objective changes authorized. Owner retest pending.

## U-05: Guided materiality questions and annual reassessment

Owner accepted guided topic-specific questions and requested annual review support. Prototype distinguishes impact and financial questions, explains suggestions without automatic dispositions, and retains previous-year draft responses read-only while requiring fresh current-year evidence/proposals. Annual rollover is confined to the materiality demo; no full reporting cycle switch or real data. Owner retest pending, #121.

## U-06: Plain-language outcomes and detailed assessment preview

Owner asked what impact and disposition meant and accepted clearer labels, detailed assessment and independent review. Both lens-specific forms require sample consultation, evidence and rationale, explicit proposed outcome, and a current assigned reviewer confirmation or return. Confirmations are demo-only; legal and inventory gaps remain; historical annual reviews keep all snapshots. Owner retest and UX-13 baseline acceptance remain pending.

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

Owner approved end-to-end redesign. First increment adds guided six-step plan, onboarding and overview handoff, revision-bound request generation and contributor/reviewer evidence workflow; distinguish gap destinations and explicit residual gaps. Remaining UX: split facility/source wizard, precise remediation deep links, full Scope 3 category decisions, disclosure mapping, generated evidence quantities and calculation integration, production cycle model. Owner retest pending; no practitioner/production approval.

### U-12b follow-up

Add functional 15-category preliminary screening and historical context reset; gap opens the first unresolved category or materiality topic. Owner retest pending. Exact facility/source deep links and disclosure mappings remain follow-up; all decisions candidate-only.
