# Driftguard — Codegeist 2026 Devpost submission draft

Paste the field contents below into [codegeist2026.devpost.com](https://codegeist2026.devpost.com/) → **Enter a Submission**. **Do not click Submit until you have reviewed every field.** This file is a draft for you to paste; nothing has been submitted.

Deadline: **Tuesday, December 22, 2026, 3:00 PM ET** (9:00 PM WAT / 12:00 PM PT). Official rules: [Rules](https://codegeist2026.devpost.com/rules).

The exact labels on the login-walled form may vary slightly. The blocks below cover the standard Devpost story fields plus the Codegeist requirements (installation link and setup instructions, public YouTube demo under 5 minutes, category and bonus prizes, a features/functionality description, and an explanation of how the project meets the Forge / Atlassian technology requirement).

Verified Monday, November 30, 2026, 10:45 AM ET (4:45 PM WAT):

---

## Project name

```
Driftguard
```

## Tagline / elevator pitch (79 characters, under the usual 200-character Devpost limit)

```
Catch Jira work that has drifted from the Confluence decision that approved it.
```

(The app's `app.rovo.description`, 78 characters, is the same idea: `Flags Jira work items that drift from their approved Confluence decision pages`.)

## Category

```
Apps for Software Teams
```

Software teams that record ADRs, RFCs, and design docs in Confluence and track the work in Jira.

## Bonus prizes

Select these three. Do **not** select Marketplace unless a listing or review ticket exists at submit time (it does not today).

- **Best Agents — Rovo / Assignable agents:** yes. The app includes a `rovo:agent` module (**Drift Steward**), reusable `action` tools, and a `rovo:skill` module (`driftguard-skill`) that other agents can use.
- **Best app with Atlassian MCP:** yes. The app exposes the same four tools through a `rovo:mcp` module (`driftguard-mcp`). An open `skills/driftguard/SKILL.md` file describes the tool contract for third-party agents.
- **Best apps with Teamwork Graph integration:** yes. Driftguard **consumes** the Teamwork Graph API only (`list-stakeholders`: assignee and reporter, their Atlassian teams, and contributors on the linked decision pages). It does not write data into the graph.
- **Best Marketplace published app:** **no.** There is no published listing and no Marketplace review ticket. A free listing of the original multi-app (Jira required + Confluence optional) app is blocked by Atlassian's current rule that multiple-app compatible Forge apps can only be listed as paid, and `app.licensing.enabled` must stay off. A Jira-only listing copy was tried and could not read Confluence pages (403). Skip this bonus unless that situation changes before you submit.

### Bonus write-up (if the form asks for one)

```
Rovo / agents: Drift Steward is a rovo:agent. It calls four Forge actions (get-issue-brief, compare-to-decisions, list-stakeholders, flag-drift). The same tools are bundled as the rovo:skill driftguard-skill, so a Rovo Studio agent can add them. The agent is instructed never to claim that a language model compared the texts; the comparison is the app's deterministic checker.

Atlassian MCP: The rovo:mcp module driftguard-mcp exposes those four tools on the Atlassian MCP server at https://mcp.atlassian.com/forge/d2b7e1a2-1c92-435b-b361-c29b6ade4f34. Skills and client setup are in skills/driftguard/SKILL.md and docs/mcp-usage.md.

Teamwork Graph: list-stakeholders consumes the Teamwork Graph API for users, teams, issues, and Confluence pages. It does not publish data into the graph.
```

---

## Video URL

```
https://www.youtube.com/watch?v=sFgh1Y8prL4
```

- YouTube oEmbed returned HTTP 200. yt-dlp reported **public**, duration **4:10** (250 seconds), under the 5:00 hard cap.
- Title: **Driftguard — Catch work that drifted from the decision**
- Channel: Nero (@toirant)
- Short link (same video): https://youtu.be/sFgh1Y8prL4

## Try it out

**Demo site** (pre-seeded; ask for an invite if needed):

```
https://one-atlas-sehj.atlassian.net
```

Contact for a demo-site invite: toirant@wearehackerone.com

Seeded tickets:

- [PLAT-33510](https://one-atlas-sehj.atlassian.net/browse/PLAT-33510) — Possible drift (ADR-001 says do not use Redis; the ticket says must use Redis)
- [PLAT-33513](https://one-atlas-sehj.atlassian.net/browse/PLAT-33513) — Aligned (ADR-002, JWT)
- [PLAT-33514](https://one-atlas-sehj.atlassian.net/browse/PLAT-33514) — No linked decision

**GitHub / source repo:** leave blank unless you publish one. A public repo is not required by the official rules, and this project's git remote has not been set.

---

## Installation link (judges)

Use the production Sharing link (Jira, plus optional Confluence on the same site):

```
https://developer.atlassian.com/console/install/d2b7e1a2-1c92-435b-b361-c29b6ade4f34?signature=AYABeG9TlbtyTOj%2B4HSrYNgbY4UAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBu8LIB5ww2gYJMGhVs1vcqAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOcxD3MHYFxA8HTU6AIBEIA73m1CX8klz%2BLrDldBCSMarZqCTXkAYiaxWeNOMijFh2u6C5CDOIJFkER3Y7vVm0X5DfumF7yzHc6APUMAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFymBvMCse3sxW8jPHkrUWyAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM0YndhuUZiWTbmPMCAgEQgDv%2FdqN7S3MMdz3%2BOLX29sTwJRyLDNFf2KJmfcqsDS6oWJjbuSbVCg13m8XnVXKyA0IHLyRWwnUL%2Fdb7pgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXwe03c%2Fr3Ugq9Xn5qYaCxYAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAw2hyZm60ZoNTDwOMoCARCAO8zEDv%2Bl8EawzD%2Bc%2Ft8jDKB3tJOMVINn4qbPD22conNPCJGTHa9mc3%2BcPd41kgfEcNn2AQbqzzwYZJE2AgAAAAAMAAAQAAAAAAAAAAAAAAAAAFfbPsk1NRzvP2jyDAPsTyj%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJMi6353Vo9ywJDug4%2F8zZh4GJ7lMz%2BYnqFIVbhPl1qV%2BxJeoNU50N7pFm8TAjvJs%2FzO%2BU1o30k%2FPJvmGEFrz67xic%3D&product=jira&product=confluence
```

The link was generated from the Developer Console under Driftguard → Distribution. Curl of this URL on November 30, 2026 returned **HTTP 200** with the Developer Console app shell (title: "Developer console"). There was no error or expired-signature page. A signed-in browser still has to pick a site and approve scopes; that consent step was not completed in the curl check (expected without a judge login).

Production was last deployed Tuesday, November 24, 2026 at 12:26 PM ET (6:26 PM WAT), after the team-verdict note-box fix. The pre-seeded demo site install is the **development** environment on one-atlas-sehj, also up to date from that same day.

## Forge app ID

```
ari:cloud:ecosystem::app/d2b7e1a2-1c92-435b-b361-c29b6ade4f34
```

Short id: `d2b7e1a2-1c92-435b-b361-c29b6ade4f34`

Use this original app, not the Jira-only listing copy (`94ef40b1-bf71-4dd5-824b-1b60be681327`).

## Testing instructions

```
Demo site (pre-seeded): https://one-atlas-sehj.atlassian.net (ask toirant@wearehackerone.com for an invite).
Own site: install with the production Sharing link in this submission (install on Jira, then also on Confluence on the same site).
Needs Jira + Confluence Cloud; Rovo only for the Drift Steward agent. The issue panel works without Rovo.

1. Open PLAT-33510 (or your drifted ticket) > "View app actions" under the summary > Driftguard. The panel is added per issue; allow access if asked.
   Expect "Possible drift": ADR-001 says "Do not use Redis", the ticket says "must use Redis".
2. PLAT-33513 => "Aligned" (ADR-002, JWT). PLAT-33514 => "No linked decision".
3. In the panel, add a note and click "Confirm drift" to save a team verdict; it appears in Verdict history.
4. Rovo > Drift Steward: "Is PLAT-33510 still aligned with the approved decision?", then "Who should I ask about this decision?" (Teamwork Graph stakeholders).
5. MCP: tools are exposed via rovo:mcp; see docs/mcp-usage.md.

To set up your own data: create a Confluence ADR page, link its URL to a Jira issue as a web link, open the panel. Full guide: judges/INSTALL.md.
```

---

## Explanation: how the project meets the main technology requirement

```
Driftguard is a Forge app. It integrates with Jira, Confluence, Rovo, and Teamwork Graph, all running on Atlassian Forge in the installing site.

- jira:issuePanel adds a Driftguard panel on a Jira work item. The app reads the issue and linked Confluence decision pages (web links or a Confluence URL in the description) through the Jira and Confluence APIs, then shows an alignment status and flagged claims.
- A deterministic checker in src/lib/alignment.js compares the ticket text with the decision text (token overlap plus contradiction patterns such as "use X" vs "do not use X"). It is ordinary code, not a language-model call, and the app does not use Forge LLM.
- rovo:agent (Drift Steward) plus four Forge actions lets a teammate ask the same questions in Rovo Chat.
- rovo:mcp (Driftguard MCP) and rovo:skill (driftguard-skill) expose those tools to Rovo Studio agents and outside MCP clients.
- list-stakeholders consumes the Teamwork Graph API for people, teams, and page contributors.
- Team verdicts are stored in Forge app storage (KVS). "Post Jira comment" and the flag-drift action write a comment only when someone asks.

Jira is required; Confluence should be connected on the same site so decision pages can be read. The app stays within Forge free-tier constraints: no Forge LLM, Containers, SQL, or Object Store.
```

---

## About the project (Devpost story sections)

### Inspiration

```
Software teams write the decision down in Confluence — an ADR, an RFC, a design doc — and then the Jira work item quietly goes another way. Acceptance criteria get edited, a comment adds scope, or the page is updated and the ticket is not. Reviewers often notice only at the end, or after something ships.

There was no place on the issue that said: here is the decision this work is supposed to follow, here is where the current ticket diverges, and here is who to ask. That is the gap Driftguard fills, in Jira and in Rovo, without sending ticket or page content to a third-party host.
```

### What it does

```
Driftguard checks whether a Jira work item still matches the Confluence decision that approved it, and puts the result on the issue.

Open a work item and add the Driftguard panel (View app actions, once per issue). The panel reads the ticket and its linked decision pages and shows one of: Possible drift, Aligned, Needs review, or No linked decision. When claims conflict, it quotes both sides — for example, an ADR that says "Do not use Redis for session storage" against a ticket that says the session service "must use Redis".

A teammate can save a team verdict (Confirm drift, Mark aligned, Needs update, or Dismiss) with a note. Verdicts are stored in Forge storage and listed under Verdict history. If the ticket or page changes after a verdict is saved, the panel warns that the verdict may be out of date. "Post Jira comment" writes a short summary to the issue, only when someone chooses to.

The same checks are available in chat: pick the Drift Steward Rovo agent and ask whether a ticket is still aligned, or who to ask. Stakeholders come from the issue's assignee and reporter plus Teamwork Graph (teams and decision-page contributors). The four tools — get-issue-brief, compare-to-decisions, flag-drift, and list-stakeholders — are also exposed over rovo:mcp and a Rovo skill.

The alignment check is deterministic code. It is not an AI comparison, and it does not call Forge LLM. It can miss subtle drift and can flag a phrasing clash that a human would dismiss; the team verdict is there for that reason.

The public demo is at https://www.youtube.com/watch?v=sFgh1Y8prL4 (4:10).
```

### How we built it

```
Driftguard is a Forge app (Node.js 24, UI Kit issue panel, Forge resolver and actions).

The core is src/lib/alignment.js: tokenize the ticket and the decision, score overlap, and apply contradiction patterns such as "use / adopt / switch to X" versus "do not use / avoid / must not use X". Decision claims are taken from headings and lines that look like an ADR or RFC decision, not from a model. Unit tests cover the checker, verdicts, staleness, and action invocation (34 passing as of November 30, 2026).

Linked pages are discovered from Jira web/remote links and from Confluence URLs in the description; the app then reads the page body with requestConfluence. Verdicts go to Forge KVS, with a content fingerprint (ticket summary and description, plus each page's id, version, and body) so a later edit can mark a verdict stale. Comments are excluded from that fingerprint, including Driftguard's own comments, so posting a verdict comment does not immediately look like a change.

Rovo integration is declared in the manifest: rovo:agent (Drift Steward), four actions, rovo:mcp, rovo:skill, and app.rovo metadata. The agent prompt tells Drift Steward to quote both sides of a conflict and never to claim that a language model compared the texts.

The app is installed on the Codegeist demo site one-atlas-sehj.atlassian.net (Jira and Confluence) and is shared for judges via a production installation link. Scope and permission changes were not made for this submission; Forge LLM, Containers, SQL, Object Store, and app licensing were not enabled.
```

### Challenges we ran into

```
The main product choice was to keep the alignment check as deterministic code rather than an LLM. That stayed inside the Forge free tier and made results repeatable, but the checker is only as good as its patterns and overlap score. It is a flag for a human, not a guarantee.

Two real bugs showed up in testing. The team-verdict note box displayed "[object Object]" because a UI Kit onChange event was stored instead of the text; the handler now reads the value from the event. An earlier stale-verdict warning fired as soon as someone posted a comment, because comments were part of the content fingerprint; the fingerprint was narrowed to the ticket summary and description and the decision page version and body.

The issue panel has to be added on each work item, which is easy to miss, so the judge guide spells that out. A free Marketplace listing of the original Jira-plus-Confluence app is not possible under current Atlassian rules without enabling paid licensing, which we will not do for this entry. A Jira-only listing copy could not read the decision pages.
```

### Accomplishments that we're proud of

```
The app is a working product on a real Jira and Confluence site, not a single hardcoded path. Judges (or we, on the demo site) can open three tickets and see Possible drift, Aligned, and No linked decision, then save a verdict or ask Drift Steward the same question in Rovo.

Teamwork Graph stakeholder lists returned real teams on the demo site, and flag-drift posted a verdict comment on PLAT-33510. The same four tools are available from the panel, the Rovo agent, a Rovo skill, and MCP.

We are also proud of saying clearly that the drift check is deterministic code, not an AI judgment.
```

### What we learned

```
Forge's Rovo modules (agent, actions, mcp, skill) let one set of tools show up in a Jira panel, in chat, and in an MCP client, as long as the tool contract stays consistent.

UI Kit event payloads are not always a raw string; reading them carelessly is enough to break a simple note field. Fingerprints have to ignore writes the app itself just made.

Atlassian's Marketplace rules for free listings and multi-app compatibility can block a Jira-plus-Confluence design even when the product needs both. The installable judge link and the demo matter more for this hackathon than forcing a listing.
```

### What's next for Driftguard

```
The useful next work is a sharper checker (more contradiction patterns, still deterministic), clearer empty and error states, and whatever path — if any — exists for a free Marketplace listing that can still read Confluence decisions. A public source repo is optional and has not been published yet.

We are not enabling Forge LLM, paid licensing, or extra Forge services for this entry.
```

---

## Built with (tags)

Add any of these that the form offers; type custom tags if needed:

```
Atlassian Forge
Jira
Confluence
Rovo
Teamwork Graph
React
JavaScript
Node.js
MCP
UI Kit
```

---

## What you must do (nothing has been submitted)

1. Review every field above, then paste them into the Devpost form yourself and press **Submit**. Do not ask anyone else to submit it, accept new agreements, or add billing.
2. Confirm you are already registered on [codegeist2026.devpost.com](https://codegeist2026.devpost.com/) with a free Devpost account, and that the submission is in your name (or as the team representative).
3. Watch the YouTube video once more and confirm it is still **Public** (not Unlisted or Private) and that you are happy with the voiceover, captions, and what it shows. This prep verified reachability, title, and length, not a frame-by-frame review of the finished cut.
4. Decide whether to publish a public GitHub repo and paste that URL. Official rules do not require one. This repo currently has no git remote. If you publish, pick a name that will not be confused with unrelated "DriftGuard" schema-drift tools, and add a LICENSE file (package.json already says MIT).
5. Leave the Marketplace bonus unchecked unless you later have a listing URL or review ticket. Do not enable `app.licensing.enabled`.
6. Decide whether to delete the empty "Untitled Agent" Rovo Studio draft on the demo site, if it is still there.
7. If the form asks for a thumbnail or gallery images, use screenshots of the three panel states and, if you have them, Drift Steward in Rovo. Do not add copyrighted music or third-party marks.
8. After you submit, send the public Devpost project URL so it can be double-checked. You can still edit a draft until the deadline; after the deadline, the official rules do not allow changes.

Full judge guide: `/workspace/codegeist/app/judges/INSTALL.md`.
