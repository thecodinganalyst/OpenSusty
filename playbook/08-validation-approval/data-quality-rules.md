# PB-08 — Data quality controls
Draft v0.1

| ID | Check | Default severity | Outcome |
|---|---|---|---|
| DQ-01 | Required fields missing | Block | Draft allowed; submission blocked unless explicit allowed exception |
| DQ-02 | Invalid dimension/unit | Block | Reject calculation |
| DQ-03 | Period outside request or cycle | Block | Correct or split with documented allocation |
| DQ-04 | Exact duplicate business record | Block | Resolve duplicate; no double count |
| DQ-05 | Potential overlapping coverage | Review | Explain overlap or correct |
| DQ-06 | Expected period missing | Block final completeness | Gap; never zero-fill |
| DQ-07 | Negative quantity | Block | Authorized correction workflow only |
| DQ-08 | Zero quantity | Review | Confirm genuine zero with evidence |
| DQ-09 | Estimate | Review | Method, assumptions, uncertainty and approval |
| DQ-10 | Significant change from comparable prior period | Review | Configurable threshold; explain anomaly |
| DQ-11 | Evidence missing or scan pending | Block approval | Supply eligible evidence or approved policy exception |
| DQ-12 | Factor absent/incompatible/unapproved | Block calculation | Resolve selection |
| DQ-13 | Source outside approved boundary | Block calculation | Boundary review |
| DQ-14 | Meter/bill reconciliation difference | Review | Configurable tolerance; explain discrepancy |
| DQ-15 | Unsupported method or disclosure | Block completeness claim | Capability gap remains visible |

Checks run at appropriate gates (entry, submission, calculation, approval, report). Version rule, severity, threshold, applicable definition and result. Store finding with affected revision, observed/expected values, status, resolution and reviewer. Re-run on change. Do not waive dimensional incompatibility, tenant isolation or unsupported calculation. Policy exceptions for missing evidence/estimates cannot masquerade as complete actual data. Distinguish blocking findings from review warnings; report unresolved limitations.

Quality dimensions: completeness, validity, accuracy (evidence/reconciliation), consistency, timeliness, traceability. Avoid a single score hiding blockers. Show coverage by source/period and actual vs estimated separately.
