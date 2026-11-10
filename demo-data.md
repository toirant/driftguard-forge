# Demo data on the Codegeist demo site

Site: https://one-atlas-sehj.atlassian.net
Seeded on Tuesday, November 10, 2026 (America/New_York).

## Drift example (for the week 1 check)

- Confluence ADR: [ADR-001: Session storage](https://one-atlas-sehj.atlassian.net/wiki/spaces/MD/pages/3899393/ADR-001-Session-storage) (page id 3899393, space MD)
  - Decision: Do not use Redis for session storage. Use Postgres instead.
- Jira work item: [PLAT-33510 — Store user sessions in Redis](https://one-atlas-sehj.atlassian.net/browse/PLAT-33510) (project PLAT, Task)
  - Acceptance criteria say the service must use Redis for sessions.
- The ADR is attached as a remote/web link on the issue.

Open PLAT-33510 in Jira, then open the Driftguard issue panel from the Apps menu. The expected status is **Possible drift**, flagging Redis.

This pair was created because the provisioned demo site has lots of sample projects, but not a ready-made decision-vs-ticket contradiction.
