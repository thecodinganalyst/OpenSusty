"""Read-only review observations, not authorization."""
import json
from urllib.request import Request, urlopen
from merge_evidence import API, pages
from reviewer_evidence import observe

QUERY = """query($owner:String!, $repo:String!, $number:Int!, $cursor:String) {
 repository(owner:$owner,name:$repo) { pullRequest(number:$number) {
 headRefOid baseRefOid reviewThreads(first:100,after:$cursor) {
 nodes { id isResolved } pageInfo { hasNextPage endCursor }
 } } } }"""

class GitHubReviewAPI(API):
    def __init__(self, repo, token):
        super().__init__(repo, token)
        self.owner, self.repo = repo.split("/")
    def threads_page(self, number, cursor):
        body = json.dumps({"query": QUERY, "variables": {
            "owner": self.owner, "repo": self.repo, "number": number,
            "cursor": cursor}}).encode()
        req = Request("https://api.github.com/graphql", data=body,
                      headers={"Authorization": "Bearer " + self.token,
                               "Content-Type": "application/json"})
        with urlopen(req, timeout=20) as response:
            result = json.load(response)
        if result.get("errors"):
            raise ValueError("GraphQL errors")
        return result["data"]["repository"]["pullRequest"]

def threads(api, number, head, base):
    cursor = None
    seen, result = set(), []
    for _ in range(100):
        pr = api.threads_page(number, cursor)
        if pr["headRefOid"] != head or pr["baseRefOid"] != base:
            raise ValueError("revision changed")
        page = pr["reviewThreads"]
        nodes = page["nodes"]
        if not isinstance(nodes, list) or len(nodes) > 100:
            raise ValueError("invalid thread page")
        for node in nodes:
            ident = node["id"]
            if not isinstance(ident, str) or not ident or ident in seen or type(node["isResolved"]) is not bool:
                raise ValueError("invalid thread")
            seen.add(ident)
            result.append({"id": ident, "resolved": node["isResolved"]})
        info = page["pageInfo"]
        if info["hasNextPage"] is False:
            return result
        nxt = info["endCursor"]
        if info["hasNextPage"] is not True or not isinstance(nxt, str) or not nxt or nxt == cursor:
            raise ValueError("invalid cursor")
        cursor = nxt
    raise ValueError("thread pagination limit")

def collect(api, number):
    if type(number) is not int or number <= 0:
        raise ValueError("invalid PR")
    path = f"pulls/{number}"
    pr = api(path)
    if pr["state"] != "open" or pr["draft"] is not False:
        raise ValueError("PR not ready")
    head, base = pr["head"]["sha"], pr["base"]["sha"]
    def scan():
        reviews = [{"id": r["id"], "reviewer_id": r["user"]["id"],
                    "head": r["commit_id"], "state": r["state"]}
                   for r in pages(api, path + "/reviews")]
        requested = api(path + "/requested_reviewers", per_page=100, page=1)
        users, teams = requested["users"], requested["teams"]
        if not isinstance(users, list) or not isinstance(teams, list) or len(users) >= 100 or teams:
            raise ValueError("incomplete or team reviewer requests")
        return {"reviews": reviews, "threads": threads(api, number, head, base),
                "pending_reviewer_ids": [u["id"] for u in users]}
    first = scan()
    if scan() != first or api(path) != pr:
        raise ValueError("review evidence changed")
    return dict(first, head=head, base=base, author_id=pr["user"]["id"],
                complete=True, stable=True)

def assess(api, number, policy):
    try:
        return observe(policy, collect(api, number))
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        return {"status": "blocked", "reason": "unavailable or inconsistent review evidence",
                "dispatch_authorized": False}
