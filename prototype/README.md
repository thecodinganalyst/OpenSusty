# OpenSusty independent React prototype — architecture

Incremental preview v0.1: runnable React prototype with UX-02/03 role journeys, navigation and mock electricity handoff. UX-04 refines visual design; UX-05–11 implement remaining screen specs; UX-12 integrates. These are synthetic UX simulations, not production features.

## Boundary

Independent static React + TypeScript + Vite package in prototype/ (not frontend/ nor website/); existing React 19/TypeScript/Vite compatibility is the initial candidate, pin tested versions and commit npm lockfile at scaffolding. Consider existing Ant Design tokens/components after UX-04; do not add Refine/API plumbing unless needed for realistic navigation. No backend, real authentication, upload, persistence of real information, remote resources, cloud provisioning or production environment settings. Simulated role selection is a demo mechanism, not security. No connection to production frontend or data. Local dev binds to localhost; owner authorized public static GitHub Pages hosting only, with no paid upgrades or real data. No production backend requests.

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

Use typed in-memory state and local fixture adapter; interactions simulate lifecycle guards, not domain implementation (error/denied/loading states deterministic). Reset restores seed, refresh may reset; no secret or credential entry. Use stable screen IDs and mock service contract to decouple presentation from fixture logic. Explicit workspace/cycle context and role-specific routes. Simulate deny-by-default and expected-revision conflicts; UI visibility is not production authorization. No direct import by production frontend.

## Fixture

[Meridian FY2026](mock-data/meridian-fy2026.json) mirrors the [canonical walkthrough](../docs/business-walkthrough.md): one office; unknown eligibility; 11 of 12 electricity months approved; synthetic diesel and electricity factors. Sample partial/complete/corrected results are illustrative and never regulatory or licensed datasets. Include evidence metadata only (not real files). Monthly request records provide the initial seed; UX-07 expands workflow and evidence states. Explicit null for missing December quantity; no auto-zero.

## Implementation checks (incremental; UX-12 integrates)

- Build and typecheck with npm ci from committed lockfile; no forced dependency resolution.
- Smoke walk through coordinator -> contributor -> reviewer -> approver/publisher -> assurance and admin tasks; verify alternate denial, missing, stale, failed and correction states, reset, no API access.
- Keyboard/focus and narrow/desktop layouts, labels and contrast; verify fixture and expected sample arithmetic.
- Record exact commands/results in PR. Existing CI and release gates unchanged; prototype build/test must be independently reproducible. Run npm ci --no-audit --no-fund, npm test and npm run build within prototype/. Unit tests cover route guards, missing/zero data, revision workflow and reset; browser UX tests remain required.

## Publishing

GitHub Pages is separate from opensusty.org and production frontend. Browser inspection 2026-12-17: https://thecodinganalyst.github.io/OpenSusty/ redirects to https://www.thecodinganalyst.com/OpenSusty/ (404 at inspection). The owner's existing personal custom domain must not be modified. Confirm the project Pages source in repository Settings > Pages; use GitHub Actions only if no existing project deployment will be overwritten. The connector cannot inspect or change repository Pages settings; browser settings require signed-in owner access. Confirm final URL from deployment output; don't assume either address is live. The workflow verifies on PR and is authorized to deploy only published synthetic build output on main via workflow_dispatch (incremental publication after explicit review); no secrets, no DNS or custom-domain changes. Until Pages source is enabled and deployment is verified, preview is local only.

Browser smoke specs live in tests/journey.spec.ts (`npx playwright install chromium`, then `npm run test:e2e`); CI installs browser dependencies. Local browser launch failed (system Chromium binary missing), and download was denied HTTP 403. Browser tests require CI evidence before merge. Local npm ci/build/unit tests/audit passed.
