"""Pure read-only selection over an explicitly supplied repository snapshot."""
import json
import sys

def select(snapshot):
    if not isinstance(snapshot, dict) or snapshot.get("complete") is not True:
        return {"status": "blocked", "reason": "incomplete snapshot"}
    if snapshot.get("hold") is not False or snapshot.get("active_work") != []:
        return {"status": "blocked", "reason": "hold or active/unknown ownership"}
    issues = snapshot.get("issues")
    completed = snapshot.get("completed")
    if not isinstance(issues, list) or not isinstance(completed, list):
        return {"status": "blocked", "reason": "missing issue state"}
    if any(type(n) is not int or n <= 0 for n in completed):
        return {"status": "blocked", "reason": "invalid dependency state"}
    seen = set()
    eligible = []
    rejected = {}
    for issue in issues:
        if not isinstance(issue, dict):
            return {"status": "blocked", "reason": "invalid issue"}
        n = issue.get("number")
        if type(n) is not int or n <= 0 or n in seen or n in completed:
            return {"status": "blocked", "reason": "inconsistent issue identity"}
        seen.add(n)
        deps = issue.get("dependencies")
        ids = issue.get("acceptance_ids")
        priority = issue.get("priority")
        if (not isinstance(deps, list) or any(type(d) is not int or d <= 0 for d in deps)
                or not isinstance(ids, list) or any(not isinstance(i, str) or not i.strip() for i in ids)
                or type(priority) is not int or priority not in (0, 1, 2)):
            rejected[str(n)] = "invalid metadata"
        elif (issue.get("approved") is not True or issue.get("ready") is not True
              or issue.get("owner", "unknown") is not None or issue.get("hold") is not False
              or not ids or not isinstance(issue.get("scope"), str) or not issue["scope"].strip()
              or not isinstance(issue.get("verification"), str) or not issue["verification"].strip()):
            rejected[str(n)] = "not ready, approved, bounded or unowned"
        elif not set(deps).issubset(completed):
            rejected[str(n)] = "incomplete dependencies"
        else:
            eligible.append((priority, n))
    return {"status": "selected" if eligible else "idle",
            "issue": min(eligible)[1] if eligible else None, "rejected": rejected}

if __name__ == "__main__":
    try:
        result = select(json.load(sys.stdin))
    except (ValueError, OSError):
        result = {"status": "blocked", "reason": "invalid snapshot"}
    print(json.dumps(result, sort_keys=True))
    sys.exit(2 if result["status"] == "blocked" else 0)
