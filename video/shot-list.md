# Driftguard demo video: shot list (draft for Miles's OK)

- **Target length:** about 3:30. Hard cap 5:00 for Devpost; upload to YouTube or Vimeo, public or unlisted.
- **Finished video (public):** https://www.youtube.com/watch?v=sFgh1Y8prL4 (4:10, title: *Driftguard — Catch work that drifted from the decision*, channel Nero / @toirant).
- **Site:** https://one-atlas-sehj.atlassian.net. Tickets: PLAT-33510 (Possible drift), PLAT-33513 (Aligned),
  PLAT-33514 (No linked decision).
- **Format:** 1920x1080 screen capture at 30 fps, browser zoom 110–125% so the panel text is readable, with a
  voiceover. No generated media. Captions are optional, from the script below.
- **Feature coverage:** issue panel, team verdict and history, Drift Steward Rovo agent, Teamwork Graph
  stakeholders, `rovo:mcp` and `rovo:skill`, and the deterministic (no-LLM) check.

| # | Time | Screen | Narration | Ticket / feature |
|---|---|---|---|---|
| 1 | 0:00–0:15 | Title card (a slide or the README title): "Driftguard: catch work that drifted from the decision" | "Teams write a decision down in Confluence, then the Jira ticket quietly goes another way. Driftguard catches that drift before it ships." | Intro |
| 2 | 0:15–0:35 | ADR-001 page in Confluence, with "Do not use Redis for session storage. Use Postgres instead." highlighted | "Here's an accepted decision: ADR-001 says don't use Redis for sessions, use Postgres." | ADR-001 (page 3899393) |
| 3 | 0:35–0:55 | PLAT-33510 in Jira: the acceptance criteria say "must use Redis", and the ADR is shown as a web link | "Two sprints later, this ticket says the session service must use Redis. It's linked to the ADR, but no one's re-read it." | PLAT-33510 |
| 4 | 0:55–1:25 | Click **View app actions > Driftguard** under the summary. The panel loads with the **Possible drift** lozenge, Linked decisions, and Flagged claims quoting "Do not use Redis" against "must use Redis" | "Open Driftguard from the issue. It reads the linked decision and flags possible drift, quoting both sides. The check is deterministic code in the app, not an LLM guess, so it's fast and repeatable." | Issue panel, Possible drift |
| 5 | 1:25–1:50 | Type the note "Confirmed in design review", click **Confirm drift**, then show Verdict history; optionally click **Post Jira comment** and show the comment | "The team makes the call. I confirm the drift with a note. It's saved to Forge storage, shows up in verdict history, and can post a comment so everyone on the ticket sees it." | Team verdict |
| 6 | 1:50–2:10 | PLAT-33513 panel: **Aligned**, linked to ADR-002 (JWT) | "When the work matches the decision, like this JWT ticket against ADR-002, Driftguard says Aligned and stays out of the way." | PLAT-33513, Aligned |
| 7 | 2:10–2:25 | PLAT-33514 panel: **No linked decision** with the prompt to link one | "And if there's no decision linked at all, it says so and nudges you to link one. It never makes up a decision." | PLAT-33514 |
| 8 | 2:25–2:55 | Rovo chat, pick **Drift Steward**, ask "Is PLAT-33510 still aligned with the approved decision?", and the answer quotes the contradiction | "The same checks are in Rovo. Drift Steward is a Rovo agent. Ask it about any ticket and it runs Driftguard's tools and quotes the conflict." | Rovo agent |
| 9 | 2:55–3:15 | Ask "Who should I ask about this decision?" and get the assignee, reporter, teams and ADR contributors | "It also tells you who to talk to, pulling teams and page contributors from Teamwork Graph." | Teamwork Graph stakeholders |
| 10 | 3:15–3:30 | Quick cut: Rovo Studio **Add tools > Connected apps > Driftguard MCP** (or the `docs/mcp-usage.md` endpoint), then the closing card: "Driftguard: Forge · Rovo agent · MCP · Teamwork Graph" | "The four tools are also exposed through Forge's Rovo MCP module and a Rovo skill, so any agent or MCP client can use them. Driftguard keeps the work honest to the decision." | rovo:mcp, rovo:skill, outro |

That's **10 shots, about 3:30**. Narration is about 245 words, roughly 70 words a minute, which leaves room for pauses while the UI loads.

## Pre-flight before recording

- Use a clean browser profile, signed in to the demo site, with notifications off and the bookmarks bar hidden.
- Add the Driftguard panel to all three issues before recording, so the "View app actions" click only needs filming
  once (shot 4).
- PLAT-33510 already has saved verdicts from testing. Either use it as is ("history from earlier reviews") or
  dismiss and re-save once so the history looks tidy. Shot 5 writes a new verdict and possibly a comment; both are
  real writes on the demo site.
- Ask the Drift Steward questions once beforehand, so the agent picker and answers are warm and the response time
  is short on camera.
- Make sure the original app (d2b7e1a2) is the one you film. The Jira-only listing copy (94ef40b1) is also
  installed on the site with the same name "Driftguard". In "View app actions", pick the entry that loads
  ADR-001 without errors.

## Recording: free options

- **OBS Studio** (free, Windows/macOS/Linux): Display or Window Capture, 1080p30, MP4 or MKV, with the mic on for a
  live voiceover.
- Simpler alternatives: the Windows Game Bar (Win+G) or Snipping Tool screen recorder; macOS Cmd+Shift+5;
  ScreenRec or Loom free tier (check the length limit).
- Free editing: Shotcut, DaVinci Resolve, or Clipchamp on Windows.
- **On the box:** `ffmpeg` with `x11grab` is installed, so a browser session on the box desktop could be recorded
  silently (for example `ffmpeg -f x11grab -r 30 -s 1920x1080 -i :<display> out.mp4`). There is no microphone, so
  the narration would need to be recorded separately by Miles. A generated voice would count as media generation
  and needs a separate OK. Recording on Miles's own machine with OBS and a live voiceover is the more natural
  option.

