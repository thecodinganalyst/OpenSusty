# Data collection and review acceptance scenarios
Draft business tests; not executable.

| ID | Given / action | Expected |
|---|---|---|
| DC-01 | Generate 12 monthly electricity requests twice | 12 unique requests |
| DC-02 | Contributor saves incomplete draft | Saved; cannot submit until required fields resolved |
| DC-03 | December missing | Coverage 11/12; incomplete, no zero-fill |
| DC-04 | Explicit zero with evidence | Reviewable zero, distinct from missing |
| DC-05 | Estimate with no method | Block submission |
| DC-06 | Estimate with method and approval | Label estimated through report |
| DC-07 | Invalid unit | Reject calculation |
| DC-08 | Overlapping invoice periods | Review finding; no unreviewed double count |
| DC-09 | Import batch contains invalid row | No committed rows; preview errors |
| DC-10 | Retry same confirmed import | No duplicate records |
| DC-11 | Same key with changed value | Proposed revision; no overwrite |
| DC-12 | Spreadsheet formula/macro | Never execute; reject unsupported content |
| DC-13 | Evidence scan pending | No download or approval |
| DC-14 | Other tenant requests evidence ID | Denied without content disclosure |
| DC-15 | Contributor approves own record | Denied under default policy |
| DC-16 | Reviewer requests changes | New submission revision; history retained |
| DC-17 | Two concurrent approvals on stale revision | One valid transition; stale action rejected |
| DC-18 | Approved input revised | Dependent runs stale; active approvals reopened |
| DC-19 | New factor release only | Historical approved result unchanged |
| DC-20 | Due date passed while assigned | Overdue derived; workflow state unchanged |
| DC-21 | Submitted request reminder scheduled | Suppressed |
| DC-22 | Authorized cancellation | Reason audited; excluded from request denominator |
| DC-23 | Unsupported mandatory disclosure | Visible gap; no compliance claim |
| DC-24 | Published report input corrected | Old snapshot retained; correction workflow |
| DC-25 | Export approved metric lineage | Trace to exact inputs, factor, boundary, evidence and approvals |
| DC-26 | Shared metric mapped to two frameworks with different boundaries | Partial mapping/gap; no automatic equivalence |

Meridian example: 12 monthly electricity requests, 11 submitted and approved, one missing. Request approval 11/12 (91.67%); period coverage 11/12 if each approved record covers one distinct month. Annual total remains incomplete. Synthetic 10,000 kWh across 11 months × 0.4 kgCO2e/kWh = 4 t partial-period result; no annual compliance claim.
