# Using Driftguard's MCP tools

Driftguard exposes four Forge actions as MCP tools through the `rovo:mcp` module (`driftguard-mcp`). The same actions back the **Drift Steward** Rovo agent, so the tools behave the same whether Rovo, a Rovo Studio custom agent, or an outside MCP client calls them.

| Tool | Kind | What it does |
| --- | --- | --- |
| `get-issue-brief` | read | Work item summary and status, linked Confluence decision pages, current check result, saved verdict |
| `compare-to-decisions` | read | Deterministic alignment check: `aligned`, `possible-drift`, `needs-review`, or `no-linked-decision`, with quoted contradictions |
| `list-stakeholders` | read | Assignee and reporter, their Atlassian teams, and the decision pages' contributors (Teamwork Graph) |
| `flag-drift` | write | Saves a verdict (`aligned`, `possible-drift`, `drifted`, `needs-update`, `dismissed`) and posts a Jira comment |

The full agent-facing contract (inputs, outputs, enums, how to answer) is in [`skills/driftguard/SKILL.md`](../skills/driftguard/SKILL.md). It is also deployed as a Rovo skill (`rovo:skill` module `driftguard-skill`).

The alignment check is deterministic code in the app (`src/lib/alignment.js`). It does not call a language model.

## Facts used below

- App ID (UUID part of `app.id` in `manifest.yml`): `d2b7e1a2-1c92-435b-b361-c29b6ade4f34`
- Demo site: `https://one-atlas-sehj.atlassian.net` (Jira + Confluence, development environment install)
- Demo issue: `PLAT-33510` ("Store user sessions in Redis"), linked to ADR-001, which says not to use Redis for session storage. Expected result: `possible-drift`.

## Option A: Rovo (no setup for users)

1. On the demo site, open **Rovo** (Ask Rovo) and pick the **Drift Steward** agent.
2. Ask: *Is PLAT-33510 still aligned with the approved decision?*
3. Drift Steward calls `get-issue-brief` / `compare-to-decisions` and quotes the contradiction. Ask *Who should I ask about this decision?* for `list-stakeholders`, and *Flag PLAT-33510 as drifted and comment on it* for `flag-drift` (Rovo shows a confirm card before the write).

Rovo Studio custom agents can also add these tools: **Create agent > Add tools > Connected apps > Driftguard MCP**. ([Build a Rovo MCP hello world app](https://developer.atlassian.com/platform/forge/build-a-hello-world-rovo-mcp/), "Use your Rovo MCP tool")

## Option B: an outside MCP client (Claude Code, Cursor, and others)

External MCP access to Forge tools is a Preview feature. ([Rovo MCP module](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/), [changelog CHANGE-3495](https://developer.atlassian.com/platform/forge/changelog/#CHANGE-3495))

### 1. Site admin: turn on external access (one time, per site)

External MCP access is **off by default** and is set per app installation.

1. Go to [Atlassian Administration](https://admin.atlassian.com/) and pick the organization.
2. **Apps > Sites > one-atlas-sehj > Connected apps**.
3. Find **Driftguard**, choose **View app details**, open the **Tools** tab, and turn on the tools.

During Preview, turning on external access exposes every tool in the `rovo:mcp` module; per-tool selection is planned for GA. Source: [Configure tools for an external MCP server](https://support.atlassian.com/organization-administration/docs/configure-tools-for-an-external-mcp-server/) and an Atlassian staff answer on the [developer community](https://community.developer.atlassian.com/t/external-ai-access-and-teamwork-graph-integration-for-forge-apps/102929). The same staff answer says the site does not need Rovo turned on for an outside client to reach a Forge app's tools.

### 2. Add the endpoint to your client

Each installed Forge app with `rovo:mcp` is served at `https://mcp.atlassian.com/forge/<appId>`. For Driftguard:

```
https://mcp.atlassian.com/forge/d2b7e1a2-1c92-435b-b361-c29b6ade4f34
```

Claude Code (the documented example):

```shell
claude mcp add --transport http driftguard https://mcp.atlassian.com/forge/d2b7e1a2-1c92-435b-b361-c29b6ade4f34
```

Then run `/mcp` in a Claude Code session to connect.

Cursor or any client that takes a remote (streamable HTTP) MCP server in JSON:

```json
{
  "mcpServers": {
    "driftguard": {
      "url": "https://mcp.atlassian.com/forge/d2b7e1a2-1c92-435b-b361-c29b6ade4f34"
    }
  }
}
```

The exact config format depends on the client; check its docs.

### 3. OAuth consent

When the client connects, it opens an **OAuth 2.1 consent screen** in the browser. You:

1. Sign in with an Atlassian account that has access to the demo site.
2. Pick the site. Only sites where Driftguard is installed **and** external access is on are offered.
3. Review the app's scopes and tools, and approve.

Calls then run **as you**, limited by your own Jira and Confluence permissions on that site. ([Rovo MCP module](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/))

Scopes shown on the consent screen are the app's own, from `manifest.yml`:

| Scope | Used for |
| --- | --- |
| `read:jira-work` | Read the issue, its description, and its remote links |
| `write:jira-work` | Post the verdict comment (`flag-drift` only) |
| `read:page:confluence` | Read linked decision pages |
| `storage:app` | Save verdicts and history in Forge storage |
| `read:graph:user:atlassian`, `read:graph:team:atlassian`, `read:graph:issue:jira`, `read:graph:page:confluence` | Teamwork Graph lookups for teams and page contributors |

### 4. Try it

Ask the client:

- *Use Driftguard to check whether PLAT-33510 still matches its decision.* → `compare-to-decisions`, expected `possible-drift` with the Redis/Postgres contradiction quoted.
- *Who should I talk to about PLAT-33510?* → `list-stakeholders`.
- *Flag PLAT-33510 as drifted with the note "Confirmed in review".* → `flag-drift` posts a Jira comment. Only run this if you mean to write to the issue.

Some clients show the tools under a prefixed or grouped name. Atlassian may group an app's tools behind a discovery tool built from the `app.rovo` metadata (tag `dguard`). ([Manifest reference: Rovo metadata](https://developer.atlassian.com/platform/forge/manifest-reference/#rovo))

## Limits and caveats

- **You need an account on the demo site.** OAuth only offers sites the signed-in user can access. A judge without an account on `one-atlas-sehj.atlassian.net` has to be invited first, or install the app on their own site.
- **The admin step can't be scripted.** It is a toggle in Atlassian Administration, and the OAuth consent needs a browser sign-in. Neither can be done headlessly from the Forge CLI.
- **Preview feature.** `rovo:mcp` and external clients are in Preview and may change. From **January 5, 2027**, apps with `rovo:mcp` must declare `app.rovo` metadata. Driftguard already does.
- **Cross-product data.** Tools only see data in the workspace where the app is installed. Driftguard is installed on both Jira and Confluence on the demo site, so it can read the linked decision pages.
- **Rovo credits.** Atlassian says MCP calls *through the Rovo MCP server* use Rovo credits from the org's shared pool. It is not documented whether calls to a Forge app's own `/forge/<appId>` endpoint count the same way, so expect that they might.
- **`flag-drift` writes.** It posts a real Jira comment visible to everyone on the issue. Rovo asks for confirmation; outside clients may or may not, depending on their tool-approval settings.

## Sources

- Rovo MCP module (Preview): https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/
- Build a Rovo MCP hello world app: https://developer.atlassian.com/platform/forge/build-a-hello-world-rovo-mcp/
- Rovo Skill module (Preview): https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-skill/
- Manifest reference, Rovo metadata (`app.rovo`): https://developer.atlassian.com/platform/forge/manifest-reference/#rovo
- Action module: https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-action/
- Configure tools for an external MCP server: https://support.atlassian.com/organization-administration/docs/configure-tools-for-an-external-mcp-server/
- Changelog CHANGE-3495 (external AI clients, Preview): https://developer.atlassian.com/platform/forge/changelog/#CHANGE-3495
- Developer community thread (admin toggle, Rovo not required): https://community.developer.atlassian.com/t/external-ai-access-and-teamwork-graph-integration-for-forge-apps/102929
