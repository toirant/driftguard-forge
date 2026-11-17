import api, { route } from "@forge/api";
import { adfToPlainText } from "./adf.js";

async function readJson(response, label) {
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${label} failed (${response.status}): ${body.slice(0, 300)}`);
  }
  return response.json();
}

export async function fetchIssue(issueKey) {
  const response = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,description,status,assignee,reporter,issuetype,issuelinks,comment,project`
  );
  return readJson(response, `GET issue ${issueKey}`);
}

export async function fetchRemoteLinks(issueKey) {
  const response = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}/remotelink`);
  if (response.status === 404) return [];
  return readJson(response, `GET remote links ${issueKey}`);
}

export function issueToText(issue) {
  const fields = issue?.fields || {};
  const summary = fields.summary || "";
  const description = adfToPlainText(fields.description);
  const comments = (fields.comment?.comments || [])
    .map((comment) => adfToPlainText(comment.body))
    .filter((text) => text && !/^\s*Driftguard\b/i.test(text))
    .slice(-5)
    .join("\n");
  return [summary, description, comments].filter(Boolean).join("\n\n");
}

const CONFLUENCE_HOST = /atlassian\.net\/wiki\/|\/wiki\/(spaces|pages|display)\//i;
const PAGE_ID = /pages\/(\d+)/i;
const DISPLAY_PATH = /\/wiki\/display\/[^/]+\/([^/?#]+)/i;

export function confluenceLinksFromIssue(issue, remoteLinks = []) {
  const links = [];
  const fields = issue?.fields || {};

  for (const link of fields.issuelinks || []) {
    const outward = link.outwardIssue;
    const inward = link.inwardIssue;
    // Standard issue-to-issue links are not Confluence pages.
    void outward;
    void inward;
  }

  for (const remote of remoteLinks) {
    const url = remote?.object?.url || remote?.url || "";
    const title = remote?.object?.title || remote?.title || url;
    if (url && CONFLUENCE_HOST.test(url)) {
      const idMatch = url.match(PAGE_ID);
      links.push({
        url,
        title,
        pageId: idMatch ? idMatch[1] : null,
        source: "remotelink",
      });
    }
  }

  // Also scan description text for pasted Confluence URLs.
  const description = adfToPlainText(fields.description);
  const urlRegex = /https?:\/\/[^\s)]+/g;
  let match;
  while ((match = urlRegex.exec(description))) {
    const url = match[0].replace(/[.,]$/, "");
    if (!CONFLUENCE_HOST.test(url)) continue;
    if (links.some((row) => row.url === url)) continue;
    const idMatch = url.match(PAGE_ID);
    const titleMatch = url.match(DISPLAY_PATH);
    links.push({
      url,
      title: titleMatch ? decodeURIComponent(titleMatch[1].replace(/\+/g, " ")) : url,
      pageId: idMatch ? idMatch[1] : null,
      source: "description",
    });
  }

  return links;
}

export async function addIssueComment(issueKey, text) {
  const response = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      body: {
        type: "doc",
        version: 1,
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text }],
          },
        ],
      },
    }),
  });
  return readJson(response, `POST comment ${issueKey}`);
}

export function issueStakeholders(issue) {
  const fields = issue?.fields || {};
  const people = [];
  const add = (person, role) => {
    if (!person?.accountId) return;
    people.push({
      accountId: person.accountId,
      displayName: person.displayName || person.accountId,
      role,
    });
  };
  add(fields.assignee, "assignee");
  add(fields.reporter, "reporter");
  return people;
}
