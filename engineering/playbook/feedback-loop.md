# Engineering feedback loop

Identify acceptance IDs, use relevant skills, implement and test, review and record evidence. For defects classify root cause: process -> playbook; repeated implementation error -> skill; missing capability -> toolbox; detectable regression -> check. Prefer regression tests and focused reusable improvements; avoid contradictory rules.

## CI completion
After pushing, inspect required checks for the exact latest head. Poll within execution limits, diagnose failed jobs, fix in scope and verify the new head. Continue while meaningful progress is possible within budget; escalate repeated failures without progress or genuine external blockers. Never report completion with pending or missing required checks.

If interrupted, persist the head SHA, completed and remaining acceptance criteria, CI links, blockers and next action in the PR. Resume from that checkpoint through an authorized execution. Update PR evidence before autonomous merge under the definition of done. Production deployment still requires explicit authorization.
