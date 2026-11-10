/**
 * Minimal Atlassian Document Format helpers used by the alignment brief.
 * Kept free of Forge imports so unit tests can run locally.
 */

function textOfNode(node) {
  if (!node) return "";
  if (typeof node === "string") return node;
  if (typeof node.text === "string") return node.text;
  if (Array.isArray(node.content)) {
    return node.content.map(textOfNode).join(node.type === "paragraph" ? "" : " ");
  }
  return "";
}

export function adfToPlainText(doc) {
  if (!doc) return "";
  if (typeof doc === "string") return doc;
  const chunks = [];
  const walk = (node) => {
    if (!node) return;
    if (typeof node === "string") {
      chunks.push(node);
      return;
    }
    if (node.type === "hardBreak") {
      chunks.push("\n");
      return;
    }
    if (typeof node.text === "string") {
      chunks.push(node.text);
    }
    if (Array.isArray(node.content)) {
      node.content.forEach(walk);
      if (
        node.type === "paragraph" ||
        node.type === "heading" ||
        node.type === "listItem" ||
        node.type === "blockquote"
      ) {
        chunks.push("\n");
      }
    }
  };
  walk(doc);
  return chunks.join("").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

export function stripHtml(html) {
  if (!html) return "";
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function textOfNodePreview(node) {
  return textOfNode(node).trim();
}
