# Driftguard

Codegeist 2026 Forge app (Apps for Software Teams).

Driftguard checks whether a Jira work item still matches the Confluence decision that approved it. It shows an alignment brief on the issue, offers a Rovo agent (Drift Steward), exposes the same tools over `rovo:mcp`, and can list stakeholders from Teamwork Graph.

The app is registered and deployed (development environment) on the demo site `one-atlas-sehj.atlassian.net`.

A public demo video (4:10, under the 5:00 Devpost limit) is on YouTube: https://www.youtube.com/watch?v=sFgh1Y8prL4 — *Driftguard — Catch work that drifted from the decision*. Judge install and testing steps are in [judges/INSTALL.md](judges/INSTALL.md). The Codegeist 2026 Devpost field draft is in [DEVPOST-SUBMIT.md](DEVPOST-SUBMIT.md) (nothing has been submitted).

For connecting to Driftguard's tools from Rovo or an outside MCP client, see [docs/mcp-usage.md](docs/mcp-usage.md). The agent-facing tool contract is [skills/driftguard/SKILL.md](skills/driftguard/SKILL.md).

## What works locally now

- `npm test` — unit tests for the deterministic alignment engine.
- `npm run lint` and `npm run typecheck` — source checks without a Forge login.

Jira, Confluence, Rovo, and Teamwork Graph calls only run after the app is registered, deployed, and installed on a site.

## After Miles creates accounts

Follow `/workspace/codegeist/accounts-needed.md`. Short version:

```bash
# already installed on the box: @forge/cli 15.1.0
forge login
cd /workspace/codegeist/app
forge register
forge deploy
forge install --demo-site
# Install to Jira (required), then connect Confluence on the same demo site
# so Driftguard can read linked decision pages.
```

Do not submit the hackathon entry or a Marketplace listing until that step is explicitly approved.

## Scripts

```bash
npm test
npm run lint
npm run typecheck
```

## Official links

- Source: https://github.com/toirant/driftguard-forge (MIT)
- Demo video: https://www.youtube.com/watch?v=sFgh1Y8prL4
- Judge install guide: [judges/INSTALL.md](judges/INSTALL.md)
- https://codegeist2026.devpost.com/
- https://developer.atlassian.com/platform/forge/getting-started/
- https://developer.atlassian.com/platform/forge/build-a-hello-world-app-in-jira/
- https://developer.atlassian.com/platform/forge/build-a-hello-world-rovo-agent/
- https://developer.atlassian.com/platform/forge/build-a-hello-world-rovo-mcp/

## Current status (local development)

Registered, deployed, and installed on the free Codegeist demo site as of Tuesday, November 10, 2026 (America/New_York).

- App id: `ari:cloud:ecosystem::app/d2b7e1a2-1c92-435b-b361-c29b6ade4f34`
- Developer Space: Codegeist (`21614d7e-fca7-4b22-a714-4193cdf72e0a`)
- Demo site: https://one-atlas-sehj.atlassian.net (active, expires 2027-02-08)
- Installed in development on Jira (required) and Confluence, version 2, up to date
- Seeded drift example: see `demo-data.md` (PLAT-33510 and ADR-001)

The issue panel has not been opened in a browser yet, so `forge logs` is still empty. After login, open the issue and choose Driftguard from the Apps menu.

