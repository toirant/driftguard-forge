import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { assessAlignment, extractDecisionClaims, findContradictions, tokenize } from "./alignment.js";
import { adfToPlainText, stripHtml } from "./adf.js";

describe("tokenize", () => {
  it("drops stopwords and lowercases", () => {
    assert.deepEqual(tokenize("The API must use Redis"), ["api", "use", "redis"]);
  });
});

describe("extractDecisionClaims", () => {
  it("captures decision headings and the following line", () => {
    const text = [
      "Context",
      "We looked at caches.",
      "Decision",
      "Do not use Redis for session storage.",
      "Consequences",
      "Use the existing SQL store.",
    ].join("\n");
    const claims = extractDecisionClaims(text);
    assert.ok(claims.some((c) => /do not use redis/i.test(c)));
  });

  it("captures explicit decision lines", () => {
    const claims = extractDecisionClaims("We decided to use Postgres for the system of record.");
    assert.equal(claims.length, 1);
  });
});

describe("findContradictions", () => {
  it("flags use vs do not use of the same term", () => {
    const flags = findContradictions(
      "Acceptance criteria: the service must use Redis for sessions.",
      "Decision: Do not use Redis for session storage."
    );
    assert.equal(flags.length, 1);
    assert.equal(flags[0].term, "redis");
  });
});

describe("assessAlignment", () => {
  it("returns no-linked-decision when nothing is linked", () => {
    const result = assessAlignment({ issueText: "Build login", decisionText: "", linkedPageCount: 0 });
    assert.equal(result.status, "no-linked-decision");
  });

  it("returns possible-drift on a clear contradiction", () => {
    const result = assessAlignment({
      issueText: "Implement sessions. Use Redis.",
      decisionText: "Decision\nDo not use Redis for session storage.",
      linkedPageCount: 1,
    });
    assert.equal(result.status, "possible-drift");
    assert.ok(result.flags.length >= 1);
  });

  it("returns aligned when the ticket follows the decision", () => {
    const result = assessAlignment({
      issueText: "Store sessions in Postgres. Do not use Redis.",
      decisionText: "Decision\nDo not use Redis for session storage. Use Postgres instead.",
      linkedPageCount: 1,
    });
    assert.equal(result.status, "aligned");
  });

  it("returns needs-review when pages have no extractable claims", () => {
    const result = assessAlignment({
      issueText: "Update the billing page copy",
      decisionText: "Meeting notes and a list of attendees. Lunch was delayed.",
      linkedPageCount: 1,
    });
    assert.equal(result.status, "needs-review");
  });
});

describe("adf and html helpers", () => {
  it("flattens a simple ADF document", () => {
    const text = adfToPlainText({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Use " },
            { type: "text", text: "Postgres" },
          ],
        },
      ],
    });
    assert.equal(text, "Use Postgres");
  });

  it("strips markup from storage HTML", () => {
    assert.equal(stripHtml("<h1>Decision</h1><p>Do not use Redis</p>"), "Decision Do not use Redis");
  });
});
