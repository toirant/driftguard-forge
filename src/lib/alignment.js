/**
 * Deterministic alignment check between a Jira work item and linked
 * decision text. No LLM calls — this must stay in the Forge free tier.
 */

const DECISION_HEADING = /\b(decision|adr|rfc|resolution|accepted(?:\s+proposal)?|design decision)\b/i;
const DECISION_LINE =
  /^\s*(decision|adr|rfc|resolution|we (?:decided|agreed|will|won't|will not)|accepted|rejected|do not use|don't use|must not|approved approach)\b[:\s-]/i;

const CONTRADICTION_PATTERNS = [
  {
    name: "negated-use",
    positive: /\b(?:use|adopt|choose|switch to|migrate to|implement with)\s+([a-z0-9]+(?:[.+#-][a-z0-9]+)*)/gi,
    negative: /\b(?:do not use|don't use|avoid|reject|rejected|must not use|cannot use|no longer use|instead of|rather than|deprecated|replace|replacing|replaced)\s+([a-z0-9]+(?:[.+#-][a-z0-9]+)*)/gi,
  },
  {
    name: "must-vs-must-not",
    positive: /\bmust\s+([a-z0-9]+(?:[.+#-][a-z0-9]+)*)/gi,
    negative: /\bmust not\s+([a-z0-9]+(?:[.+#-][a-z0-9]+)*)/gi,
  },
];

const STOP = new Set(
  "a an the and or but if then than to of in on for with from by as is are was were be been being this that those these it its we our you your they their will shall should must can may not no yes at into about over after before".split(" ")
);

export function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9.+#\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1 && !STOP.has(t));
}

function unique(list) {
  return [...new Set(list)];
}

function overlapScore(aTokens, bTokens) {
  if (!aTokens.length || !bTokens.length) return 0;
  const b = new Set(bTokens);
  const hits = aTokens.filter((t) => b.has(t));
  return hits.length / aTokens.length;
}

export function extractDecisionClaims(text) {
  const lines = String(text || "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const claims = [];
  let captureNext = false;
  for (const line of lines) {
    const isHeading = DECISION_HEADING.test(line) && line.length < 80;
    if (isHeading) {
      captureNext = true;
      if (DECISION_LINE.test(line) || /:/.test(line)) {
        claims.push(line);
      }
      continue;
    }
    if (captureNext || DECISION_LINE.test(line)) {
      claims.push(line);
      captureNext = false;
    }
  }
  return unique(claims).slice(0, 20);
}

function isNegatedAt(text, index) {
  const before = text.slice(Math.max(0, index - 24), index).toLowerCase();
  return /(?:do not|don't|dont|must not|cannot|can not|no longer|never)\s+$/.test(before);
}

function collectMatches(regex, text, { skipNegated = false } = {}) {
  const found = [];
  const copy = new RegExp(regex.source, regex.flags);
  let match;
  while ((match = copy.exec(text))) {
    if (skipNegated && isNegatedAt(text, match.index)) {
      continue;
    }
    found.push(String(match[1] || "").toLowerCase());
    if (copy.lastIndex === match.index) copy.lastIndex += 1;
  }
  return unique(found.filter(Boolean));
}

export function findContradictions(issueText, decisionText) {
  const flags = [];
  for (const pattern of CONTRADICTION_PATTERNS) {
    const issuePos = new Set(collectMatches(pattern.positive, issueText, { skipNegated: true }));
    const issueNeg = new Set(collectMatches(pattern.negative, issueText));
    const decisionPos = new Set(collectMatches(pattern.positive, decisionText, { skipNegated: true }));
    const decisionNeg = new Set(collectMatches(pattern.negative, decisionText));
    for (const term of issuePos) {
      if (decisionNeg.has(term)) {
        flags.push({
          type: "contradiction",
          term,
          issueClaim: `use ${term}`,
          decisionClaim: `do not use ${term}`,
        });
      }
    }
    for (const term of issueNeg) {
      if (decisionPos.has(term)) {
        flags.push({
          type: "contradiction",
          term,
          issueClaim: `do not use ${term}`,
          decisionClaim: `use ${term}`,
        });
      }
    }
  }
  return flags;
}

function lowOverlapClaims(claims, issueTokens) {
  return claims
    .map((claim) => {
      const tokens = tokenize(claim);
      return { claim, score: overlapScore(tokens, issueTokens) };
    })
    .filter((row) => row.score < 0.25 && tokenize(row.claim).length >= 3)
    .slice(0, 8);
}

/**
 * @param {{ issueText: string, decisionText: string, linkedPageCount: number, claims?: string[] }} input
 */
export function assessAlignment(input) {
  const issueText = String(input.issueText || "").trim();
  const decisionText = String(input.decisionText || "").trim();
  const linkedPageCount = Number(input.linkedPageCount || 0);
  const claims = input.claims || extractDecisionClaims(decisionText);

  if (!linkedPageCount || !decisionText) {
    return {
      status: "no-linked-decision",
      summary: "No linked Confluence decision was found on this work item.",
      flags: [],
      weakClaims: [],
      claimCount: 0,
    };
  }

  const contradictions = findContradictions(issueText, decisionText);
  const weakClaims = lowOverlapClaims(claims, tokenize(issueText));

  if (contradictions.length) {
    return {
      status: "possible-drift",
      summary: `Found ${contradictions.length} possible contradiction${contradictions.length === 1 ? "" : "s"} between the work item and the linked decision.`,
      flags: contradictions,
      weakClaims,
      claimCount: claims.length,
    };
  }

  if (!claims.length) {
    return {
      status: "needs-review",
      summary: "Linked pages were found, but no clear decision claims could be extracted. Review the pages manually.",
      flags: [],
      weakClaims: [],
      claimCount: 0,
    };
  }

  if (weakClaims.length >= 2) {
    return {
      status: "needs-review",
      summary: "The work item may be missing several claims from the linked decision.",
      flags: [],
      weakClaims,
      claimCount: claims.length,
    };
  }

  return {
    status: "aligned",
    summary: "No contradictions were found between the work item and the linked decision claims.",
    flags: [],
    weakClaims,
    claimCount: claims.length,
  };
}

export const STATUS_LABELS = {
  aligned: "Aligned",
  "possible-drift": "Possible drift",
  "needs-review": "Needs review",
  "no-linked-decision": "No linked decision",
  drifted: "Drift confirmed",
  dismissed: "Dismissed",
  "needs-update": "Needs update",
};

export const VERDICT_STATUSES = ["aligned", "possible-drift", "drifted", "needs-update", "dismissed"];

/** Small stable hash (djb2) of the given strings. */
export function hashText(...parts) {
  const text = parts.map((part) => String(part || "")).join("\u0000");
  let hash = 5381;
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16);
}

export const normalizeForHash = (text) => String(text || "").replace(/\s+/g, " ").trim().toLowerCase();

export const FINGERPRINT_VERSION = "v2";

/**
 * Stable content fingerprint. Inputs are only the ticket summary + description
 * and each decision page's id, version number and body. Comments, status,
 * `updated` timestamps and anything Driftguard itself writes are excluded, so
 * saving a verdict or posting a comment never changes it.
 */
export function contentFingerprint({ summary, description, pages = [] }) {
  const issuePart = `${normalizeForHash(summary)}|${normalizeForHash(description)}`;
  const pagePart = pages
    .filter((page) => page && (page.text || page.version))
    .map((page) => `${page.pageId || ""}@${page.version ?? ""}:${normalizeForHash(page.text)}`)
    .sort()
    .join("||");
  return `${FINGERPRINT_VERSION}:${hashText(issuePart, pagePart)}`;
}
