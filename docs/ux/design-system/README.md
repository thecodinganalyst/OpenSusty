# UX-04 — OpenSusty visual design system

Version 0.2 · 2026-12-18 · candidate for owner/usability review. This is a visual and interaction baseline for the independent prototype, not final branding, production authorization, or accessibility certification. [Live preview](https://www.thecodinganalyst.com/OpenSusty/); [screen registry](../information-architecture/navigation.md); [role journeys](../journeys/role-journeys.md).

## Direction

A calm, professional enterprise workspace for a first-time sustainability reporter. Lead with the next task and reporting context, then completeness, source and evidence; do not make the dashboard look like a compliance scorecard. The left navigation uses restrained forest/teal; the content area is neutral, spacious and data-led. Semantic colors are reserved for state. No decorative photography or external fonts; local system fonts improve performance and privacy. The logo is a temporary typographic prototype mark, not a final brand decision.

## Token conventions

Source of truth: [prototype CSS custom properties](../../../prototype/src/style.css). Use names rather than raw hex in feature CSS. The following pairs define candidate semantic palettes:

| Purpose | Foreground | Background |
|---|---|---|
| Main text | #172E2B | #FFFFFF / #F3F6F5 |
| Supporting text | #47615D | #FFFFFF / #F3F6F5 |
| Primary action | #FFFFFF | #075E51 (hover #06473F) |
| Sidebar | #E9F5F1 | #123A35 |
| Selected navigation | #E9F5F1 | #285B50, left marker #B4EFCF |
| Success / approved | #16533D | #E3F3EB |
| Attention / missing / unresolved | #68430C | #FFF1D4 |
| Error / blocked | #8E2525 | #FCE8E5 |
| Info / submitted | #254D78 | #E5EFFA |
| Neutral / draft / demo | #405955 | #EDF2F1 |

Panel border #D5E0DD is decorative; interactive control boundary #718C85. Keyboard focus uses a 3px #A55A07 outline on light backgrounds, #FFD28A against dark navigation. Status markers supplement explicit text; no status depends on color alone. Progress bars duplicate visible numbers rather than conveying unique meaning.

| Type / space | Specification |
|---|---|
| Font | System UI stack; 16px base, 1.5 line-height; no CDN |
| Page heading | 28–36px, weight 720, line-height 1.22 |
| Section heading | 20px, line-height 1.3 |
| Metric | 32px, tabular numerals; unit 15px |
| Labels, body | 16px; 650 label weight; navigation 14px |
| Secondary metadata | 12–13px; minimum 11px short month/status labels |
| Spacing | 4px base; 8/12/16/20/24/32/40px scale |
| Controls | 8px radius, 44px minimum button/input/select height; checkbox has a 44px clickable label row |
| Panels | 14px radius, subtle border and shadow, 24px padding (16px narrow) |

## Layout and interaction

- Desktop: 256px sidebar, main region max 1340px; 3-column coverage/metric grid when space allows. Page heading after workspace context, next action above metrics. At 970px compact padding and auto-fit metrics; at 730px stack navigation above content. No sticky overlay. Navigation labels wrap; the data-table region may scroll horizontally at 320px, not the entire page. Future high-density tables may opt for a task-specific, non-duplicated list layout.
- Current role and cycle are explicit, platform administration remains platform context, and active navigation is marked with text/weight, indicator and aria-current. Prototype role switch is not auth. Skip link and main landmark; intentional navigation moves focus to main, role selector retains focus. All actions use native keyboard-accessible controls. Focus must not be hidden by overlays. Avoid hover-only information and use readable labels for icon controls.
- Use one primary action for the immediate task; secondary actions have clear verbs. State irreversible release/correction effects in production confirmation designs; never simulate a real publication or credential.
- Form inputs: permanent labels, explicit units/periods, hint and validation message via aria-describedby, aria-invalid on invalid fields, first invalid field focused. Announce failed submission via alert, success via polite status. Missing explicitly differs from zero, estimation, and unsupported. Preserve entered values on invalid input. Sample evidence metadata is not a real upload.
- Tables: caption, column headers, row identity, status text, revision and scoped permitted action; figures carry explicit units. Use stable row identity, sort/filter/pagination only when actual data requires it, accessible headers and status while refreshing. Do not show unauthorized row details. At narrow widths retain all information in an explicitly labelled scroll region. Preserve lineage and actual source revisions.
- Empty: short reason and next permitted action, e.g. reviewer queue clear; never equate empty with zero or completion. Error: specific corrective action and retry only where safe; retain form content and avoid exposing internal/security information. Stale or denied: neutral explanation, no restricted records; offer refresh/return as appropriate. Loading: keep stable heading and scope, announce loading with role=status and aria-busy on the region, replace with content or error, do not display fabricated zero or enable unsafe duplicate mutation. No mock latency is invented in this synchronous demo; test loading once asynchronous screens exist. 
- Reporting data: explicitly state partial/complete **coverage**, not regulatory eligibility. Distinguish illustrative factors, methodology gaps, units, reporting periods and boundary/evidence revisions. Color cannot represent approval or completeness by itself.

## Component mapping (production candidate only)

Existing frontend uses Ant Design 5.27.6 and Refine. [Ant Design 5 theme documentation](https://5x.ant.design/docs/react/customize-theme/): review ConfigProvider theme.token and component overrides in production after UX-13. Suggested mapping: colorPrimary #075E51; colorTextBase #172E2B; colorBgLayout #F3F6F5; colorBgContainer #FFFFFF; colorBgElevated #FFFFFF; borderRadius 8; fontSize 16; controlHeight 44. Verify derived hover/active/disabled/focus/text and semantic contrast rather than assuming generated palettes pass. Map semantic text/background pairs explicitly where needed. No dependency or frontend changes in UX-04.

| Pattern | Prototype | Candidate Ant Design component |
|---|---|---|
| Workspace shell | landmarks, native buttons, role select | Layout, Menu, Select, Breadcrumb as needed |
| Primary/secondary action | button/secondary | Button; Popconfirm/Modal for consequential actions |
| Context and metric | Status, Metric (components.tsx) | Tag, Card, Statistic, Progress |
| Form and field feedback | native input/checkbox, described errors | Form.Item, InputNumber, Checkbox, Alert |
| Request list | captioned native table, scroll region | Table with accessible caption/headers and responsive scroll |
| Empty/error/denied | EmptyState, feedback alerts, neutral denied page | Empty, Alert, Result |
| Loading | documented pattern, not simulated | Spin or Skeleton + live status and busy region |

## Verification and traceability

Target WCAG 2.2 AA; apply [1.4.3 text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum) (4.5:1 for the normal text pairs used here), [1.4.11 non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast) (3:1 for identified control / focus pairs), [WCAG quick reference](https://www.w3.org/WAI/WCAG22/quickref/) incl. keyboard, use of color, reflow, focus visible, labels and error identification. Playwright checks implemented text pairs and selected control/focus pairs, keyboard skip/focus, input errors, zero value, reviewer empty state, and 320/375/768/1440 widths. This is targeted coverage, not a complete accessibility audit; screen reader user testing, zoom, high contrast mode, report exports, charts and future async states remain for later UX stages.

| Feature / scenario | UX convention and current evidence |
|---|---|
| F01–F05, F06, F13; PB-01–05, DC-14/15/17 and MAT-01–06 | scope banner, role-aware navigation, denied page, unresolved status; onboarding and plan now interactive candidates (UX-05/06) |
| F07–F09; PB-06, DC-01–08/13/20–22 | month grid, request table, form hint/error, zero handling, evidence metadata; real import/upload deferred |
| F10–F14; PB-07/08, GHG-01–19, DC-15–19 | metric units, partial/illustrative labels, submit/review statuses, empty queue; method detail screens deferred |
| F15–F19; PB-08–10, DC-24/25, RP-01–20 | table, scoped status, revision and immutable release/correction conventions for upcoming screen specs; no claim these workflows are implemented |
| GAP-05, GAP-11 | readable contrast/keyboard/layout baseline; practitioner, real user and accessible export testing remain open |

Validate visual direction with Dennis and non-expert users; record findings at UX-13. No requirement, licensing, IAM, cloud or compliance claim changes.
