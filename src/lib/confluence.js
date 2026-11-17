import api, { route } from "@forge/api";
import { stripHtml } from "./adf.js";

async function readJson(response, label) {
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${label} failed (${response.status}): ${body.slice(0, 300)}`);
  }
  return response.json();
}

export async function fetchPage(pageId) {
  const response = await api
    .asUser()
    .requestConfluence(route`/wiki/api/v2/pages/${pageId}?body-format=storage`);
  return readJson(response, `GET Confluence page ${pageId}`);
}

export function pageToText(page) {
  const title = page?.title || "";
  const storage = page?.body?.storage?.value || page?.body?.atlas_doc_format?.value || "";
  const body = typeof storage === "string" ? stripHtml(storage) : "";
  return [title, body].filter(Boolean).join("\n");
}

export async function loadDecisionPages(links) {
  const pages = [];
  for (const link of links) {
    if (!link.pageId) {
      pages.push({
        title: link.title,
        url: link.url,
        pageId: null,
        text: "",
        error: "Could not determine a Confluence page id from this link.",
      });
      continue;
    }
    try {
      const page = await fetchPage(link.pageId);
      pages.push({
        title: page.title || link.title,
        url: link.url,
        pageId: link.pageId,
        text: pageToText(page),
        version: page.version?.number ?? null,
        error: null,
      });
    } catch (error) {
      pages.push({
        title: link.title,
        url: link.url,
        pageId: link.pageId,
        text: "",
        error: error.message,
      });
    }
  }
  return pages;
}
