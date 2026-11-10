import { assessAlignment, extractDecisionClaims, STATUS_LABELS } from "./alignment.js";
import {
  addIssueComment,
  confluenceLinksFromIssue,
  fetchIssue,
  fetchRemoteLinks,
  issueStakeholders,
  issueToText,
} from "./jira.js";
import { loadDecisionPages } from "./confluence.js";
import { collectGraphStakeholders } from "./graph.js";
import { loadVerdict, saveVerdict } from "./storage.js";

export { STATUS_LABELS };

export async function buildBrief(issueKey, { includeGraph = false, cloudId } = {}) {
  const issue = await fetchIssue(issueKey);
  const remoteLinks = await fetchRemoteLinks(issueKey);
  const links = confluenceLinksFromIssue(issue, remoteLinks);
  const pages = await loadDecisionPages(links);
  const issueText = issueToText(issue);
  const decisionText = pages.map((page) => page.text).filter(Boolean).join("\n\n");
  const claims = extractDecisionClaims(decisionText);
  const alignment = assessAlignment({
    issueText,
    decisionText,
    linkedPageCount: pages.filter((page) => page.text).length,
    claims,
  });
  const savedVerdict = await loadVerdict(issueKey);
  const people = issueStakeholders(issue);

  let graph = { teams: [], contributors: [] };
  if (includeGraph) {
    graph = await collectGraphStakeholders({
      accountIds: people.map((person) => person.accountId),
      cloudId,
      pageIds: pages.map((page) => page.pageId).filter(Boolean),
    });
  }

  return {
    issueKey,
    summary: issue.fields?.summary || issueKey,
    status: issue.fields?.status?.name || "",
    issueType: issue.fields?.issuetype?.name || "",
    projectKey: issue.fields?.project?.key || "",
    issueExcerpt: issueText.slice(0, 1200),
    pages: pages.map((page) => ({
      title: page.title,
      url: page.url,
      pageId: page.pageId,
      error: page.error,
      excerpt: (page.text || "").slice(0, 400),
    })),
    alignment,
    claims,
    savedVerdict,
    people,
    graph,
  };
}

export async function recordVerdict(issueKey, { status, note }) {
  const brief = await buildBrief(issueKey);
  const record = await saveVerdict(issueKey, {
    status,
    note,
    flaggedClaims: brief.alignment.flags,
  });
  const label = STATUS_LABELS[status] || status;
  const flagText = brief.alignment.flags
    .map((flag) => `${flag.decisionClaim} vs ${flag.issueClaim}`)
    .join("; ");
  const comment = [
    `Driftguard verdict: ${label}.`,
    note || brief.alignment.summary,
    flagText ? `Flagged: ${flagText}` : "",
  ]
    .filter(Boolean)
    .join(" ");
  await addIssueComment(issueKey, comment);
  return { verdict: record, comment, brief };
}
