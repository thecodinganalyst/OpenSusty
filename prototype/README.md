# OpenSusty independent React prototype — architecture

Incremental preview v0.8: runnable React prototype with UX-02/03 role journeys, navigation and mock electricity handoff, plus [UX-04 visual design system](../docs/ux/design-system/README.md), reusable components, accessible field feedback and responsive task tables. [UX-05 organisation onboarding](../docs/ux/screens/ux-05-onboarding.md) adds a simulated six-step flow with safe sample facts, draft/resume and changed-fact review history. [UX-06 reporting plan](../docs/ux/screens/ux-06-reporting-plan.md) adds a task-focused gap summary and editable proposal, distinct materiality lenses, a sample boundary/source register, review revision history and gap register. [UX-07 collection](../docs/ux/screens/ux-07-data-collection.md) extends S04–06 with assignments, overdue, drafts, basis and evidence validation, revision history and fixture-only P1 batch staging. [UX-08 emissions](../docs/ux/screens/ux-08-emissions.md) adds pinned calculation manifests, factor version selection, separate Scope 2 results and Scope 3 screening; standalone Emission factors (S07b) imports bundled fictional editions into an append-only in-memory candidate history, with no external downloads or activation. U-16 adds bounded local fictional CSV/TSV reading, column mapping, validation, edition comparison, separate sample reviewer decisions and exact matching; no native workbook parser, actual uploads or production selection. [UX-09 review and audit](../docs/ux/screens/ux-09-review-approval-audit.md) adds fixed findings, pinned packets, separate review and management decisions, revocation, invalidation and read-only scoped assurance. [UX-10 disclosures](../docs/ux/screens/ux-10-disclosures.md) adds coverage, redacted appendix previews, separate approval and sample release, linked corrections and next-cycle reference proposals. UX-11 implements remaining screen specs; UX-12 integrates. These are synthetic UX simulations, not production features.

## Boundary

Independent static React + TypeScript + Vite package in prototype/ (not frontend/ nor website/); existing React 19/TypeScript/Vite compatibility is the initial candidate, pin tested versions and commit npm lockfile at scaffolding. Consider existing Ant Design tokens/components after UX-04; do not add Refine/API plumbing unless needed for realistic navigation. No backend, real authentication, server upload, persistence of real information, remote resources, cloud provisioning or production environment settings. Simulated role selection is a demo mechanism, not security. No connection to production frontend or data. Local dev binds to localhost; owner authorized public static GitHub Pages hosting only, with no paid upgrades or real data. No production backend requests.

## Planned layout

```text
prototype/
  README.md
  mock-data/meridian-fy2026.json     # actual initial seed
  package.json / package-lock.json # committed
  src/
    app/             # shell, role/cycle context, route registry, reset
    components/      # accessible form, task, status, navigation, table
    features/        # onboarding, planning, collection, emissions, review,
                     # disclosure, administration
    mock/            # typed fixtures, in-memory service, deterministic transitions
    styles/          # design tokens from UX-04
  tests/             # unit + keyboard/role/journey smoke tests
```

UX-05 uses a separate typed in-memory setup transition model, with only fixed synthetic identity and profile choices; no regulatory evaluation or actual authentication. Use typed in-memory state and local fixture adapter; interactions simulate lifecycle guards, not domain implementation (error/denied/loading states deterministic). Reset restores seed, refresh may reset; no secret or credential entry. Use stable screen IDs and mock service contract to decouple presentation from fixture logic. Explicit workspace/cycle context and role-specific routes. Simulate deny-by-default and expected-revision conflicts; UI visibility is not production authorization. No direct import by production frontend.

## Fixture

[Meridian FY2026](mock-data/meridian-fy2026.json) mirrors the [canonical walkthrough](../docs/business-walkthrough.md): one office; unknown eligibility; 11 of 12 electricity months approved; synthetic diesel and electricity factors. Sample partial/complete/corrected results are illustrative and never regulatory or licensed datasets. Include evidence metadata only (not real files). Monthly request records provide the initial seed; UX-07 expands workflow and evidence states. Explicit null for missing December quantity; no auto-zero.

## Implementation checks (incremental; UX-12 integrates)

- Build and typecheck with npm ci from committed lockfile; no forced dependency resolution.
- Smoke walk through coordinator -> contributor -> reviewer -> approver/publisher -> assurance and admin tasks; verify alternate denial, missing, stale, failed and correction states, reset, no API access.
- Keyboard/focus and narrow/desktop layouts, labels and contrast; verify fixture and expected sample arithmetic.
- Record exact commands/results in PR. Existing CI and release gates unchanged; prototype build/test must be independently reproducible. Run npm ci --no-audit --no-fund, npm test and npm run build within prototype/. Unit tests cover route guards, missing/zero data, revision workflow and reset; browser UX tests remain required.

## Publishing

Public preview: [https://www.thecodinganalyst.com/OpenSusty/](https://www.thecodinganalyst.com/OpenSusty/) (GitHub project URL [https://thecodinganalyst.github.io/OpenSusty/](https://thecodinganalyst.github.io/OpenSusty/) redirects to the existing personal custom domain). GitHub Pages is separate from opensusty.org and production frontend; do not change personal domain, DNS or website settings.

Owner enabled GitHub Actions as the project Pages source and manually dispatched [initial deployment, 2026-12-18](https://github.com/thecodinganalyst/OpenSusty/actions/runs/50207760786). Verification and deployment succeeded. Public browser smoke confirmed coordinator overview, contributor submission of synthetic 1200 kWh, reviewer approval, updated coordinator coverage (11/12 to 12/12, illustrative Scope 2 4.00 to 4.48 tCO₂e), and reset to the seed.

Pushes to main touching prototype/** or .github/workflows/prototype-pages.yml automatically verify and deploy the static build. Manual workflow_dispatch on main remains available for recovery; pull requests only verify. The deployment depends on successful unit tests, build, dependency audit and Playwright smoke testing, uses a dedicated github-pages environment with least-privilege deployment permissions, and serializes deploy jobs. Unrelated research, application and marketing changes do not trigger automatic prototype deployment. No secrets, DNS, production APIs, real data or paid resources are involved. Keep existing repository and environment protections; if they block a deployment, investigate rather than bypass them.


UX-04 adds contrast token checks, keyboard focus, field-linked errors, zero submission, empty queue and narrow-view reflow checks. These are targeted tests, not a full accessibility audit. Browser smoke specs live in tests/journey.spec.ts (`npx playwright install chromium`, then `npm run test:e2e`); CI installs browser dependencies. Local browser launch failed (system Chromium binary missing), and download was denied HTTP 403. Browser tests require CI evidence before merge. Local npm ci/build/unit tests/audit passed.
