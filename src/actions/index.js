import { buildBrief, recordVerdict, STATUS_LABELS } from "../lib/brief.js";

function issueKeyFrom(payload) {
  return payload?.issueKey || payload?.context?.jira?.issueKey || payload?.context?.jira?.key;
}

function cloudIdFrom(payload) {
  return payload?.context?.cloudId;
}

export async function handleAction(payload) {
  const moduleKey = payload?.context?.moduleKey || payload?.actionKey;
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
        cloudId: cloudIdFrom(payload),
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
