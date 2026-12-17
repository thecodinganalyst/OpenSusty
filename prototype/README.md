# OpenSusty independent React prototype — architecture

Design proposal and mock fixture only; not yet a runnable app. UX-12 implements the runtime after screen designs; UX-01 seeds the fixture so design work uses one consistent case.

## Boundary

Independent static React + TypeScript + Vite package in prototype/ (not frontend/ nor website/); existing React 19/TypeScript/Vite compatibility is the initial candidate, pin tested versions and commit npm lockfile at scaffolding. Consider existing Ant Design tokens/components after UX-04; do not add Refine/API plumbing unless needed for realistic navigation. No backend, real authentication, upload, persistence of real information, remote resources, cloud provisioning or production environment settings. Simulated role selection is a demo mechanism, not security. No connection to production frontend or data. Default local-only dev; any hosted demo requires separate authorization and no paid upgrades.

## Planned layout

```text
prototype/
  README.md
  mock-data/meridian-fy2026.json     # actual initial seed
  package.json / package-lock.json # generated later
  src/
    app/             # shell, role/cycle context, route registry, reset
    components/      # accessible form, task, status, navigation, table
    features/        # onboarding, planning, collection, emissions, review,
                     # disclosure, administration
    mock/            # typed fixtures, in-memory service, deterministic transitions
    styles/          # design tokens from UX-04
  tests/             # unit + keyboard/role/journey smoke tests
```

Use typed in-memory state and local fixture adapter; interactions simulate lifecycle guards, not domain implementation (error/denied/loading states deterministic). Reset restores seed, refresh may reset; no secret or credential entry. Use stable screen IDs and mock service contract to decouple presentation from fixture logic. Explicit workspace/cycle context and role-specific routes. Simulate deny-by-default and expected-revision conflicts; UI visibility is not production authorization. No direct import by production frontend.

## Fixture

[Meridian FY2026](mock-data/meridian-fy2026.json) mirrors the [canonical walkthrough](../docs/business-walkthrough.md): one office; unknown eligibility; 11 of 12 electricity months approved; synthetic diesel and electricity factors. Sample partial/complete/corrected results are illustrative and never regulatory or licensed datasets. Include evidence metadata only (not real files). Monthly request records provide the initial seed; UX-07 expands workflow and evidence states. Explicit null for missing December quantity; no auto-zero.

## Implementation checks (future UX-12)

- Build and typecheck with npm ci from committed lockfile; no forced dependency resolution.
- Smoke walk through coordinator -> contributor -> reviewer -> approver/publisher -> assurance and admin tasks; verify alternate denial, missing, stale, failed and correction states, reset, no API access.
- Keyboard/focus and narrow/desktop layouts, labels and contrast; verify fixture and expected sample arithmetic.
- Record exact commands/results in PR. Existing CI and release gates unchanged; prototype build/test must be independently reproducible. No runtime tests claimed today.
