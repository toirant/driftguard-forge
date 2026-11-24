# Demo data on the Codegeist demo site

Site: https://one-atlas-sehj.atlassian.net
Jira project: **PLAT** (Platform Development). Confluence space: **MD** (Mobile Development).

The demo shows one ticket in each Driftguard state. Open each work item in Jira, then open the Driftguard issue panel from the Apps menu.

| State | Work item | Linked decision |
|---|---|---|
| **Possible drift** | [PLAT-33510 — Store user sessions in Redis](https://one-atlas-sehj.atlassian.net/browse/PLAT-33510) | [ADR-001: Session storage](https://one-atlas-sehj.atlassian.net/wiki/spaces/MD/pages/3899393/ADR-001-Session-storage) |
| **Aligned** | [PLAT-33513 — Implement JWT bearer token authentication for the public API](https://one-atlas-sehj.atlassian.net/browse/PLAT-33513) | [ADR-002: API authentication](https://one-atlas-sehj.atlassian.net/wiki/spaces/MD/pages/6062081/ADR-002+API+authentication) |
| **No linked decision** | [PLAT-33514 — Add dark mode toggle to account settings](https://one-atlas-sehj.atlassian.net/browse/PLAT-33514) | none |

## 1. Possible drift — PLAT-33510 (seeded Nov 10, 2026)

- ADR-001 (page id 3899393) decision: *Do not use Redis for session storage. Use Postgres instead.*
- The work item's acceptance criteria say the service must use Redis for sessions.
- Expected status: **Possible drift**, flagging Redis.

## 2. Aligned — PLAT-33513 (seeded Nov 24, 2026)

- ADR-002 (page id 6062081) decision: *Use JWT bearer tokens for API authentication. Accepted. Do not use server-side session cookies for the public API.*
- The work item describes authenticating the public API with JWT bearer tokens and no session cookies, which agrees with ADR-002.
- Expected status: **Aligned**.

## 3. No linked decision — PLAT-33514 (seeded Nov 24, 2026)

- A normal feature ticket with no Confluence page linked.
- Expected status: **No linked decision**, with a prompt to link one.

## How the decisions are linked

Each ADR is attached to its work item as a native remote/web link (relationship "mentioned in"), which Driftguard reads through the Jira `/remotelink` API. There are no Jira issue links involved.

All three expected states were checked against the app's own `assessAlignment()` in `src/lib/alignment.js`. The original drifted pair was created because the provisioned demo site has many sample projects but no ready-made decision-vs-ticket contradiction.
