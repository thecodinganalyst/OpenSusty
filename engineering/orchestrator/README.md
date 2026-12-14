# Read-only controller (rollout B)
Pure Python 3.10+ selector. No network, writes, dispatch, credentials or scheduling.
Run tests: python -m unittest discover -s engineering/orchestrator -p 'test_*.py'
Run selector: python engineering/orchestrator/controller.py < snapshot.json
Snapshot must explicitly contain complete=true, hold=false, active_work=[], completed (verified dependency issue numbers), and issues (list). Each issue needs number, approved, ready, owner (null only if verified unowned), hold, priority (0–2), dependencies, acceptance_ids, scope and verification. A trusted future adapter must establish these facts; labels and issue text alone cannot authorize work. Missing or ambiguous repository state must set complete=false. Selected is advisory, never a lease or authorization. Dependencies are hard eligibility gates, then priority and issue number determine order. No live adapter or event trigger yet.

## Direct development boundary
The legacy guarded runtime is not a prerequisite for approved direct ChatGPT implementation under the autonomous development playbook. Its hold and provider policies remain unchanged; do not use direct implementation to bypass repository-wide holds or protected refs.
