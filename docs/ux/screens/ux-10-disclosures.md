# UX-10 — Disclosure, release and correction (S08, S09, S10)

Issue #118. F16–F19 / PB-09; RP-01–20, DC-24/26, IAM-37; production backlog #69/#70/#71/#74 remains separate. See [reporting acceptance](../../../playbook/examples/reporting-acceptance.md), [role journeys](../journeys/role-journeys.md), [UX-09](ux-09-review-approval-audit.md), [UX-08](ux-08-emissions.md).

## Screen flows

- **S08 Disclosures:** visible gap checklist (unresolved applicability, boundary, methods, unsupported Scope 3 and governance evidence). Coordinator creates a draft from current management-approved calculation packet; preview shows partial coverage, alternative methods, limitations and draft CSV preview. Fixed unsupported narrative and private-link scenarios block approval; actual private links are never rendered. Each edit pins a new draft revision. Returned draft can be revised. Separate management acknowledgement approves exact disclosure revision, then assigned Publisher explicitly confirms redacted sample release. No actual export file, public publication, external filing or regulatory approval occurs.
- **S10 Released reports:** viewer sees only explicitly projected release summary, correction link and limitations; never draft, input IDs, factor IDs, internal packet/run identifiers, evidence links or audit history. Unpublished and denied assignment states are empty. Earlier release selected separately and remains unchanged.
- **S09 Release lineage:** assurance role with assigned access sees release → draft → packet → run, correction link and release decision history alongside pinned input evidence. Expired/revoked/out-of-scope views hide all lineage.
- **Correction / next cycle:** coordinator obtains a newly approved calculation packet, creates linked correction of latest release with fixed reason, repeats separate disclosure approval and publication. The initial release remains immutable and selectable. Next FY2027 proposal uses release reference only; idempotent creation, no new live cycle/actuals. Sample improvement action has owner and evidence requirement. No prior-year comparison unless boundary compatible (withheld in demo).

## Acceptance probes

| IDs | UX evidence |
|---|---|
| RP-01/02 | Scope 1 2.70 + location 4.00 = 6.70 sample; alternative market-based 2.30 + fuel 2.70 = 5.00, mixed period clearly labelled; never both methods added. |
| RP-03–06 | Partial period 11/12; missing not zero; inventory incomplete even at 12/12; no clause fulfilment, applicability unresolved, no full compliance claim. |
| RP-07/08 | Fixed unsupported policy claim blocks approval; approved figures not editable. AI path deferred. |
| RP-09/10 | Draft/CSV preview labelled, limits retained; private link toggle blocks approval/release and link itself withheld. Public projection allowlist. No PDF/CSV file generation at design stage. |
| RP-11/12 / IAM-37 | Separate management/publisher, explicit confirmation, current revision and assignment required; denied sample action recorded, dependent stale draft invalidated. |
| RP-13–15 / DC-24/26 | New packet, linked correction, original snapshot retained; factor selection alone does not replace prior release; deterministic summary values and internal lineage. |
| RP-16–19 | Prior-year comparison withheld, one next-cycle proposal only, reference not actual; closing sample improvement requires evidence. |
| RP-20 | Every release explicitly says external filing unconfirmed. |

## Narrow screen and design limitations

Semantic sections, labelled controls and native disclosure controls; locally scrollable table. Role switch and access scenarios are mock only. Partial synthetic release is an explicit limited appendix, never a complete sustainability report. Release snapshots and events in memory only; actual authorization, concurrency, immutable persistence, export formats, licensing, disclosure mapping and report-specific regulatory gates remain production work. No real dataset or network publication; prototype hosting only. Test model guards, full browser handoff, redaction, historical release, viewer denial and reset.
