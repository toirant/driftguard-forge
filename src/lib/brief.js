import { assessAlignment, contentFingerprint, extractDecisionClaims, STATUS_LABELS } from "./alignment.js";
import {
  addIssueComment,
  confluenceLinksFromIssue,
  fetchIssue,
  fetchRemoteLinks,
  issueStakeholders,
  issueToText,
} from "./jira.js";
import { adfToPlainText } from "./adf.js";
import { loadDecisionPages } from "./confluence.js";
import { collectGraphStakeholders } from "./graph.js";
import { loadHistory, loadVerdict, markCommented, saveVerdict } from "./storage.js";
import { appendHistory, buildComment, cleanNote, isStale, validateVerdictStatus } from "./verdict.js";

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
  const currentFingerprint = contentFingerprint({
    summary: issue.fields?.summary,
    description: adfToPlainText(issue.fields?.description),
    pages,
  });
  const savedVerdict = await loadVerdict(issueKey);
  const history = await loadHistory(issueKey);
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
    verdictStale: isStale(savedVerdict, currentFingerprint),
    history,
    fingerprint: currentFingerprint,
    people,
    graph,
  };
}

/**
 * Save a verdict in KVS. Posts a Jira comment only when `comment` is true
 * (the Rovo flag-drift action does; the panel's verdict buttons do not).
 */
export async function recordVerdict(issueKey, { status, note, comment = false }) {
  validateVerdictStatus(status);
  const brief = await buildBrief(issueKey);
  const record = await saveVerdict(issueKey, {
    status,
    note: cleanNote(note),
    flaggedClaims: brief.alignment.flags,
    fingerprint: brief.fingerprint,
    commented: comment,
  });
  let commentText = "";
  if (comment) {
    commentText = buildComment({ verdict: record, alignment: brief.alignment, note });
    await addIssueComment(issueKey, commentText);
  }
  const updated = {
    ...brief,
    savedVerdict: record,
    verdictStale: false,
    history: appendHistory(brief.history, record),
  };
  return { verdict: record, comment: commentText, brief: updated };
}

/** Post a Jira comment summarising the current check and latest verdict. */
export async function postComment(issueKey, { note } = {}) {
  const brief = await buildBrief(issueKey);
  const text = buildComment({ verdict: brief.savedVerdict, alignment: brief.alignment, note });
  await addIssueComment(issueKey, text);
  const savedVerdict = brief.savedVerdict ? await markCommented(issueKey) : null;
  return { comment: text, brief: { ...brief, savedVerdict: savedVerdict || brief.savedVerdict } };
}
