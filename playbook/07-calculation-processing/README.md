# PB-07 Calculation and processing

Status: Draft operational guidance; practitioner and clause-level review pending.
Version: 0.1

## Objective
Complete this stage with documented decisions and evidence before dependent work is finalized.

## Prerequisites and inputs
Approved boundary, activity records, factor catalogue and methodology versions.

## Responsible parties
GHG analyst and reviewer.

## Procedure
1. Classify sources by scope
2. normalize units
3. select applicable factors by geography, activity and period
4. calculate
5. aggregate without double counting
6. document assumptions and uncertainty.

## Business rules and exceptions
Use deterministic services; retain immutable input/factor/method versions; distinguish location and market based Scope 2 where applicable; screen all relevant Scope 3 categories before exclusions.

## Application responsibilities
Provide plain-language prompts, structured records, evidence links, validation feedback and review status. Preserve decisions and revisions. Route unresolved judgement to the responsible reviewer rather than silently choosing an answer.

## Outputs
Reproducible calculation runs and metric results.

## Acceptance criteria
A reviewer can recompute results; incompatible factors block calculation; revised inputs invalidate affected approvals.

## References
See [framework research register](../../knowledge/frameworks/README.md). Verify applicable versions and clauses before production implementation.

## Detailed methodologies
- [Scope 1](scope-1.md)
- [Scope 2](scope-2.md)
- [Scope 3](scope-3.md)
- [Emission factor management](../../knowledge/methodologies/emission-factor-management.md)
- [Acceptance scenarios](../examples/ghg-acceptance.md)
