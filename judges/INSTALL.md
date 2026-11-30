# Driftguard: judge install and testing guide

Driftguard is a Forge app for Jira and Confluence Cloud. It flags a Jira work item that has drifted from the
Confluence decision (ADR, RFC or design doc) that approved it. The alignment check is deterministic code
(`src/lib/alignment.js`). It does not call a language model.

A public demo video (4:10) is on YouTube: https://www.youtube.com/watch?v=sFgh1Y8prL4 (*Driftguard — Catch work that drifted from the decision*).

The app has three parts:

- **Jira issue panel.** Shows the alignment status, the linked decisions, any flagged claims, and a team verdict.
- **Drift Steward Rovo agent.** Asks the same questions in chat and names the stakeholders through Teamwork Graph.
- **`rovo:mcp` server and `rovo:skill`.** Make the same four tools available to Rovo Studio agents and outside MCP clients.

## Option 1: try it on our demo site (fastest)

Everything is already installed and seeded on **https://one-atlas-sehj.atlassian.net**. If you need an account,
contact toirant@wearehackerone.com and we will invite you. Then skip to "Open the issue panel" below and use these
tickets:

| Ticket | Linked decision | Expected status |
|---|---|---|
| [PLAT-33510](https://one-atlas-sehj.atlassian.net/browse/PLAT-33510) Store user sessions in Redis | [ADR-001: Session storage](https://one-atlas-sehj.atlassian.net/wiki/spaces/MD/pages/3899393/ADR-001-Session-storage) | **Possible drift** (flags Redis) |
| [PLAT-33513](https://one-atlas-sehj.atlassian.net/browse/PLAT-33513) JWT bearer token auth for the public API | [ADR-002: API authentication](https://one-atlas-sehj.atlassian.net/wiki/spaces/MD/pages/6062081/ADR-002+API+authentication) | **Aligned** |
| [PLAT-33514](https://one-atlas-sehj.atlassian.net/browse/PLAT-33514) Add dark mode toggle | none | **No linked decision** |

Note: PLAT-33510 already has saved verdicts and a history from our own testing. That is expected.

## Option 2: install on your own site

### Prerequisites

- An Atlassian Cloud site with **Jira and Confluence** (a free developer site is enough:
  https://go.atlassian.com/cloud-dev). Jira is required; Confluence is needed for decision pages.
- Site admin rights, so you can install apps.
- **Rovo enabled** on the site, but only for the Drift Steward agent. The issue panel works without Rovo.

### Install

1. Open the install link (production environment, Jira plus optional Confluence):

   https://developer.atlassian.com/console/install/d2b7e1a2-1c92-435b-b361-c29b6ade4f34?signature=AYABeG9TlbtyTOj%2B4HSrYNgbY4UAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBu8LIB5ww2gYJMGhVs1vcqAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOcxD3MHYFxA8HTU6AIBEIA73m1CX8klz%2BLrDldBCSMarZqCTXkAYiaxWeNOMijFh2u6C5CDOIJFkER3Y7vVm0X5DfumF7yzHc6APUMAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFymBvMCse3sxW8jPHkrUWyAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM0YndhuUZiWTbmPMCAgEQgDv%2FdqN7S3MMdz3%2BOLX29sTwJRyLDNFf2KJmfcqsDS6oWJjbuSbVCg13m8XnVXKyA0IHLyRWwnUL%2Fdb7pgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXwe03c%2Fr3Ugq9Xn5qYaCxYAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAw2hyZm60ZoNTDwOMoCARCAO8zEDv%2Bl8EawzD%2Bc%2Ft8jDKB3tJOMVINn4qbPD22conNPCJGTHa9mc3%2BcPd41kgfEcNn2AQbqzzwYZJE2AgAAAAAMAAAQAAAAAAAAAAAAAAAAAFfbPsk1NRzvP2jyDAPsTyj%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJMi6353Vo9ywJDug4%2F8zZh4GJ7lMz%2BYnqFIVbhPl1qV%2BxJeoNU50N7pFm8TAjvJs%2FzO%2BU1o30k%2FPJvmGEFrz67xic%3D&product=jira&product=confluence

   The link is generated in the Developer Console under **Driftguard (app d2b7e1a2-1c92-435b-b361-c29b6ade4f34) >
   Distribution** (https://developer.atlassian.com/console/myapps/d2b7e1a2-1c92-435b-b361-c29b6ade4f34/manage/distribution).
2. Pick your site and install for **Jira**.
3. When asked, also install or connect **Confluence** on the same site. Driftguard reads the linked decision pages
   from there. If you skip this, the panel shows "Some pages could not be read".
4. Review the scopes and approve. They are: read and write Jira work, read Confluence pages, app storage, and
   Teamwork Graph reads for users, teams, issues and pages. Write access is only used when you save a verdict
   comment.

### Set up test data (about 3 minutes)

Our demo data is described in `demo-data.md`. To recreate the drifted example:

1. **In Confluence**, create a page titled `ADR-001: Session storage` in any space, with this body:

   > **Status:** Accepted
   > **Decision:** Do not use Redis for session storage. Use Postgres instead.
   > **Reason:** One fewer service to run; Postgres is already highly available.

   Publish it and copy its URL. It looks like `https://<site>/wiki/spaces/<KEY>/pages/<id>/...`. Driftguard needs
   the numeric `/pages/<id>/` part.
2. **In Jira**, create a work item `Store user sessions in Redis` with the description:

   > Acceptance criteria: the session service must use Redis for sessions, with a 30-minute TTL.
3. Link the page to the work item **as a web link**. On the issue, choose **Link work item > Web link** (or use the
   link icon under the summary), paste the Confluence page URL, and save. A Confluence page URL pasted into the
   issue description also works.
4. Optional, to see the other two states:
   - An aligned pair: ADR-002 says "Use JWT bearer tokens for API authentication. Do not use server-side session
     cookies for the public API." The ticket says "Authenticate the public API with JWT bearer tokens; no session
     cookies."
   - A ticket with no link at all, which shows "No linked decision".

## Open the issue panel

The issue panel is **added per issue**. Opening it on one issue does not add it to the others.

1. Open the work item.
2. In the row of quick-add buttons under the issue summary, click **View app actions** (the `•••`/apps button), then
   choose **Driftguard**.
3. The panel appears in the issue body. On first use it may ask you to **Allow access**. Approve it, since the app
   reads Jira and Confluence as you.

What you should see:

- A status lozenge: **Possible drift**, **Aligned**, **Needs review** or **No linked decision**.
- **Linked decisions**, with links to the Confluence pages.
- **Flagged claims**, quoting the decision and the ticket text that conflict. For example, "Do not use Redis"
  against "must use Redis".
- **Decision points the ticket does not mention**.
- **Team verdict**. Add a note, then choose **Confirm drift**, **Mark aligned**, **Needs update** or **Dismiss**.
  The verdict is saved in Forge storage and appears under **Verdict history**. **Post Jira comment** writes a
  summary comment. If the ticket changes after a verdict is saved, the panel warns "Verdict may be out of date".

## Drift Steward (Rovo agent)

1. Open **Rovo** (Ask Rovo or Chat) and choose the **Drift Steward** agent from the agent list.
2. Try the conversation starters, or ask:
   - *Is PLAT-33510 still aligned with the approved decision?* The agent calls `get-issue-brief` and
     `compare-to-decisions`, and quotes the Redis/Postgres contradiction.
   - *Who should I ask about this decision?* The agent calls `list-stakeholders`: the assignee and reporter, their
     Atlassian teams, and the decision page's contributors, all from Teamwork Graph.
   - *Flag PLAT-33510 as drifted and comment on it.* The agent calls `flag-drift`. Rovo shows a confirmation card
     before the write, and the comment then appears on the issue.
3. In Rovo Studio you can add the same tools to your own agent: **Create agent > Add tools > Connected apps >
   Driftguard MCP**. The `driftguard-skill` Rovo skill bundles the tool instructions.

## Outside MCP client (optional, Preview)

Atlassian serves the tools at `https://mcp.atlassian.com/forge/d2b7e1a2-1c92-435b-b361-c29b6ade4f34`. A site admin
first turns on external access in **Atlassian Administration > Apps > Sites > <site> > Connected apps > Driftguard >
Tools**. The client then signs in through OAuth and calls run as you. Full steps, including Claude Code and Cursor
config, are in [`docs/mcp-usage.md`](../docs/mcp-usage.md).

## Troubleshooting

| Symptom | Fix |
|---|---|
| No Driftguard panel on the issue | The panel is added per issue. Use **View app actions > Driftguard** under the summary on each issue. |
| Panel asks for access or shows a consent prompt | Click **Allow access** and approve. Calls run as the signed-in user. |
| "Some pages could not be read" / 403 | Make sure Driftguard is installed on **Confluence** on the same site, and that you can view the page. |
| "No linked decision" when you expected a result | The link must be a Confluence page URL containing `/pages/<id>/`, added as a web link or in the description. Click **Re-check**. |
| Drift Steward is missing | Rovo must be enabled on the site, and the app must be installed after Rovo was turned on. Reload Rovo. |
| Stakeholders list is short | Teamwork Graph only returns teams and contributors that exist on your site. A fresh site may only show the assignee and reporter. |

---

## Devpost "Testing instructions" (short version)

```
Demo site (pre-seeded): https://one-atlas-sehj.atlassian.net (ask toirant@wearehackerone.com for an invite).
Own site: install with https://developer.atlassian.com/console/install/d2b7e1a2-1c92-435b-b361-c29b6ade4f34?signature=AYABeG9TlbtyTOj%2B4HSrYNgbY4UAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBu8LIB5ww2gYJMGhVs1vcqAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOcxD3MHYFxA8HTU6AIBEIA73m1CX8klz%2BLrDldBCSMarZqCTXkAYiaxWeNOMijFh2u6C5CDOIJFkER3Y7vVm0X5DfumF7yzHc6APUMAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFymBvMCse3sxW8jPHkrUWyAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM0YndhuUZiWTbmPMCAgEQgDv%2FdqN7S3MMdz3%2BOLX29sTwJRyLDNFf2KJmfcqsDS6oWJjbuSbVCg13m8XnVXKyA0IHLyRWwnUL%2Fdb7pgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXwe03c%2Fr3Ugq9Xn5qYaCxYAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAw2hyZm60ZoNTDwOMoCARCAO8zEDv%2Bl8EawzD%2Bc%2Ft8jDKB3tJOMVINn4qbPD22conNPCJGTHa9mc3%2BcPd41kgfEcNn2AQbqzzwYZJE2AgAAAAAMAAAQAAAAAAAAAAAAAAAAAFfbPsk1NRzvP2jyDAPsTyj%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJMi6353Vo9ywJDug4%2F8zZh4GJ7lMz%2BYnqFIVbhPl1qV%2BxJeoNU50N7pFm8TAjvJs%2FzO%2BU1o30k%2FPJvmGEFrz67xic%3D&product=jira&product=confluence (install on Jira, then also on Confluence on the same site).
Needs Jira + Confluence Cloud; Rovo only for the agent.

1. Open PLAT-33510 > "View app actions" under the summary > Driftguard (the panel is added per issue; allow access if asked).
   Expect "Possible drift": ADR-001 says "Do not use Redis", the ticket says "must use Redis".
2. PLAT-33513 => "Aligned" (ADR-002, JWT). PLAT-33514 => "No linked decision".
3. In the panel, add a note and click "Confirm drift" to save a team verdict; it appears in Verdict history.
4. Rovo > Drift Steward: "Is PLAT-33510 still aligned with the approved decision?", then "Who should I ask about this decision?" (Teamwork Graph stakeholders).
5. MCP: tools are exposed via rovo:mcp; see docs/mcp-usage.md.
To set up your own data: create a Confluence ADR page, link its URL to a Jira issue as a web link, open the panel. Full guide: judges/INSTALL.md.
```
