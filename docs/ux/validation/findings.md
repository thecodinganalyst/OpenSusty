# Prototype usability findings

## U-01: Undecided reporting objective led to a dead end on mobile

- Owner walkthrough, 19 December 2026, public v0.9. Observed: with the reporting objective set to “Not decided,” Applicability showed a primary action for the voluntary path. Tapping it produced an error pointing back to an unspecified earlier control. The owner reported getting stuck.
- Remediation: explain both next steps before interaction. “Change reporting objective” returns to the profile and focuses the objective field. “Save draft and exit” preserves the undecided option; no silent change or claim about legal obligations. The voluntary review action appears only when eligible.
- Automated retest: 320px onboarding browser regression covers the message, save/resume, keyboard focus and voluntary review with obligations still unresolved.
- Owner retest and overall prototype acceptance: pending; see #121. No private screenshot or real company information stored here.
