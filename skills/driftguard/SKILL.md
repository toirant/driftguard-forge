---
name: driftguard
description: Check whether a Jira work item still matches the Confluence decision page (ADR, RFC, or design doc) that approved it, quote any contradiction, name the people and teams to ask, and record a drift verdict on the issue when the user asks. Use for questions like "is PLAT-123 still aligned with the design?" or "who owns this decision?".
compatibility: Requires the Driftguard Forge app installed on the Jira site (Confluence on the same site for decision pages). Tools act with the calling user's permissions.
license: MIT
allowed-tools: get-issue-brief compare-to-decisions flag-drift list-stakeholders
---

# Driftguard

Driftguard checks whether a Jira work item has drifted from the Confluence decision page that approved it. A "decision page" is any Confluence page linked from the issue (a remote link or a Confluence URL in the description), usually an ADR, RFC, or design doc.

The comparison is a **deterministic alignment check provided by the app** (pattern rules for contradictions such as "use X" vs "do not use X", plus claim overlap). It is not a large language model judgment. Never say or imply that a model compared the texts.

## When to use

- Someone asks whether a ticket is still aligned with its approved design, ADR, or RFC.
- A work item's description or acceptance criteria may contradict a decision page.
- Someone asks who owns the decision or the work, or who to talk to about it.
- The user explicitly asks to record, flag, or comment a drift verdict on an issue.

Do not use these tools for general Jira search, editing issue fields, or writing decision pages.

## Inputs common to every tool

| Input | Type | Required | Notes |
| --- | --- | --- | --- |
| `issueKey` | string | yes | A Jira issue key such as `PLAT-33510`. Case-insensitive; it is normalised to upper case. If it is missing or not shaped like a key, the tool returns `{ "ok": false, "error": "Please provide a Jira issue key, for example PAYT-42." }`. Inside Jira, the current issue from context is used when no key is given. |

Every tool returns `ok: true` on success, or `{ "ok": false, "error": "<message>" }` on failure (for example, the issue does not exist or the user cannot see it). Report the error plainly; do not retry with a guessed key.

## Tools

### `get-issue-brief` (read only)

Loads the work item and everything Driftguard knows about it.

Returns:

- `issueKey`, `summary`, `status` (the Jira workflow status name, for example `To Do`).
- `pages`: linked decision pages, each `{ title, url, pageId, excerpt, error }`. `error` is set when a linked page could not be read.
- `alignment`: the current check result (see `compare-to-decisions`).
- `savedVerdict`: the last recorded verdict `{ status, note, checkedAt, flaggedClaims, fingerprint, commented }`, or `null` if none.

Use it first when you need the page list or the saved verdict.

### `compare-to-decisions` (read only)

Runs the alignment check between the work item and its linked decision pages.

Returns:

- `alignment.status`, one of:
  - `aligned`: no contradictions found against the extracted decision claims.
  - `possible-drift`: at least one contradiction found; see `alignment.flags`.
  - `needs-review`: pages are linked but no clear decision claims could be extracted, or several decision claims are missing from the work item.
  - `no-linked-decision`: no readable Confluence decision page is linked to the issue.
- `alignment.summary`: one-sentence explanation.
- `alignment.flags`: contradictions, each with `decisionClaim` (text from the decision page) and `issueClaim` (text from the work item).
- `alignment.weakClaims`: decision claims with little overlap with the work item, each `{ claim, score }`.
- `alignment.claimCount`: number of decision claims extracted.
- `claims`: the decision claims extracted from the pages (up to 20).
- `pages`: `{ title, url, error }` for each linked page.

### `list-stakeholders` (read only)

Lists who to talk to about the work item and its decision.

Returns:

- `people`: issue people, each `{ accountId, displayName, role }` where `role` is `assignee` or `reporter`.
- `teams`: Atlassian teams those people belong to, from Teamwork Graph, each `{ id, displayName, source: "teamwork-graph" }`.
- `contributors`: contributors to the linked decision pages, from Teamwork Graph, each `{ id, displayName, role: "page-contributor", source: "teamwork-graph" }`.

Teamwork Graph lookups fail soft: if they are unavailable the lists are empty rather than an error.

### `flag-drift` (writes: saves a verdict and posts a Jira comment)

Records a verdict on the issue and posts a short Driftguard comment on it. **Only call this when the user clearly asks to record, flag, or comment a verdict.** It is visible to everyone who can see the issue.

| Input | Type | Required | Notes |
| --- | --- | --- | --- |
| `issueKey` | string | yes | As above. |
| `status` | string | yes | Exactly one of `aligned`, `possible-drift`, `drifted`, `needs-update`, `dismissed`. Any other value is rejected with `Unknown verdict "<value>". Use one of: aligned, possible-drift, drifted, needs-update, dismissed.` If omitted, Driftguard records `possible-drift`. |
| `note` | string | no | Short note for the comment. Whitespace is collapsed and it is cut to 500 characters. |

Verdict meanings:

- `aligned`: a person confirmed the work item matches the decision.
- `possible-drift`: the check or a person suspects drift that still needs confirming.
- `drifted`: drift is confirmed (shown as "Drift confirmed").
- `needs-update`: the decision page or the ticket should be updated to match the other.
- `dismissed`: the flag was reviewed and is not a real problem.

Note that `needs-review` and `no-linked-decision` are check results only; they are not valid verdicts.

Returns `verdict` (the saved record: `{ status, note, checkedAt, flaggedClaims, fingerprint, commented }`), `comment` (the exact comment text posted), and `label` (human-readable status, for example `Drift confirmed`).

## How to answer

1. Get the issue key from the user or the current Jira context. If there is none, ask for it.
2. Call `compare-to-decisions`. Call `get-issue-brief` as well if you need the page links or the saved verdict.
3. Lead with the status in plain words, then quote each flag as: the decision says "<decisionClaim>", but the work item says "<issueClaim>". Link the decision page (`pages[].url`).
4. If the status is `no-linked-decision`, say so and suggest linking the ADR or design doc to the issue. Never invent a decision.
5. If the status is `needs-review`, list the `weakClaims` the user should check by hand.
6. When asked who to talk to, call `list-stakeholders` and name the assignee, reporter, teams, and page contributors.
7. Call `flag-drift` only on an explicit request, with the status the user chose. Confirm afterwards with the `label` and the comment text that was posted.
8. If a saved verdict exists, mention it and when it was recorded (`savedVerdict.checkedAt`).

Keep answers short and specific, and remind the user that the comparison is Driftguard's deterministic check, not a model judgment, if they ask how it decided.
