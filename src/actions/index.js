import { buildBrief, recordVerdict, STATUS_LABELS } from "../lib/brief.js";
import { cloudIdFrom, issueKeyFrom, moduleKeyFrom } from "../lib/invocation.js";

export async function handleAction(payload, context) {
  const moduleKey = moduleKeyFrom(payload, context);
  const issueKey = issueKeyFrom(payload);
  if (!issueKey) {
    return { ok: false, error: "Please provide a Jira issue key, for example PAYT-42." };
  }

  try {
    if (moduleKey === "get-issue-brief") {
      const brief = await buildBrief(issueKey);
      return {
        ok: true,
        issueKey,
        summary: brief.summary,
        status: brief.status,
        pages: brief.pages,
        alignment: brief.alignment,
        savedVerdict: brief.savedVerdict,
      };
    }

    if (moduleKey === "compare-to-decisions") {
      const brief = await buildBrief(issueKey);
      return {
        ok: true,
        issueKey,
        alignment: brief.alignment,
        claims: brief.claims,
        pages: brief.pages.map((page) => ({ title: page.title, url: page.url, error: page.error })),
      };
    }

    if (moduleKey === "flag-drift") {
      const status = payload.status || "possible-drift";
      const result = await recordVerdict(issueKey, {
        status,
        note: payload.note || "",
        comment: true,
      });
      return {
        ok: true,
        issueKey,
        verdict: result.verdict,
        comment: result.comment,
        label: STATUS_LABELS[status] || status,
      };
    }

    if (moduleKey === "list-stakeholders") {
      const brief = await buildBrief(issueKey, {
        includeGraph: true,
        cloudId: cloudIdFrom(payload, context),
      });
      return {
        ok: true,
        issueKey,
        people: brief.people,
        teams: brief.graph.teams,
        contributors: brief.graph.contributors,
      };
    }

    return { ok: false, error: `Unknown action: ${moduleKey || "none"}` };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}
