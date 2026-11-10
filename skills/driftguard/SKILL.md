# Driftguard

Use Driftguard tools to check whether a Jira work item still matches the Confluence decision (ADR, RFC, or design doc) that approved it.

## When to use

- A developer or reviewer asks if a ticket is still aligned with an approved design.
- A work item's acceptance criteria or comments may have drifted from a decision page.
- Someone needs to know who owns the decision or the work.

## Tools

These actions are exposed by the Driftguard Forge app through the Rovo MCP module (`rovo:mcp`).

- `get-issue-brief` — load the ticket, linked decision pages, and any saved verdict. Required input: `issueKey`.
- `compare-to-decisions` — run the deterministic alignment check. Required input: `issueKey`.
- `list-stakeholders` — list issue people, Teamwork Graph teams, and page contributors. Required input: `issueKey`.
- `flag-drift` — save a verdict and comment on the issue. Required inputs: `issueKey`, `status` (`aligned`, `possible-drift`, `needs-update`, or `drifted`). Optional: `note`.

## How to answer

1. Get the issue key from the user or the current Jira context.
2. Call `compare-to-decisions` (or `get-issue-brief` first if you need the page list).
3. Quote any flagged contradiction (decision claim vs work-item claim). Do not invent a decision if no page is linked; tell the user to link one.
4. Call `list-stakeholders` when asked who to talk to.
5. Call `flag-drift` only when the user clearly asks to record a verdict or comment.

The comparison is a deterministic check provided by the app, not a hidden model judgment. Do not claim otherwise.
