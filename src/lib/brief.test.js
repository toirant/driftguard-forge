import { describe, it, mock } from "node:test";
import assert from "node:assert/strict";

// Fake Forge runtime: Jira/Confluence responses shaped like the real demo-site
// data (PLAT-33510 + ADR-001), and an in-memory KVS.
const kvsStore = new Map();
const comments = [];
const adf = (text) => ({ type: "doc", version: 1, content: [{ type: "paragraph", content: [{ type: "text", text }] }] });
const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body, text: async () => JSON.stringify(body) });

const issue = {
  key: "PLAT-33510",
  fields: {
    summary: "Store user sessions in Redis",
    description: adf("Acceptance criteria: the service must use Redis for sessions."),
    status: { name: "To Do" },
    issuetype: { name: "Task" },
    project: { key: "PLAT" },
    comment: { comments: [] },
  },
};
const page = {
  title: "ADR-001: Session storage",
  body: { storage: { value: "<h2>Decision</h2><p>Do not use Redis for session storage. Use Postgres instead.</p>" } },
};

mock.module("@forge/api", {
  namedExports: {
    route: (strings, ...values) => strings.reduce((acc, s, i) => acc + s + (values[i] ?? ""), ""),
  },
  defaultExport: {
    asUser: () => ({
      requestJira: async (path, opts) => {
        if (opts?.method === "POST" && path.endsWith("/comment")) {
          comments.push(JSON.parse(opts.body).body.content[0].content[0].text);
          return json({ id: "1" }, 201);
        }
        if (path.endsWith("/remotelink")) {
          return json([{ object: { url: "https://one-atlas-sehj.atlassian.net/wiki/spaces/MD/pages/3899393/ADR-001", title: "ADR-001: Session storage" } }]);
        }
        return json(issue);
      },
      requestConfluence: async () => json(page),
    }),
  },
});
mock.module("@forge/kvs", {
  namedExports: {
    kvs: {
      get: async (key) => kvsStore.get(key),
      set: async (key, value) => void kvsStore.set(key, structuredClone(value)),
    },
  },
});

const { buildBrief, recordVerdict, postComment } = await import("./brief.js");

describe("brief against demo-site shaped data", () => {
  it("flags Redis drift from the real ADR text", async () => {
    const brief = await buildBrief("PLAT-33510");
    assert.equal(brief.alignment.status, "possible-drift");
    assert.equal(brief.alignment.flags[0].term, "redis");
    assert.equal(brief.pages[0].pageId, "3899393");
    assert.equal(brief.savedVerdict, null);
  });

  it("persists a verdict without commenting, and survives a reload", async () => {
    const result = await recordVerdict("PLAT-33510", { status: "drifted", note: "Confirmed with the tech lead" });
    assert.equal(result.verdict.status, "drifted");
    assert.equal(comments.length, 0);
    const reloaded = await buildBrief("PLAT-33510");
    assert.equal(reloaded.savedVerdict.status, "drifted");
    assert.equal(reloaded.savedVerdict.note, "Confirmed with the tech lead");
    assert.equal(reloaded.verdictStale, false);
    assert.equal(reloaded.history.length, 1);
  });

  it("marks the verdict stale when the ticket changes", async () => {
    issue.fields.description = adf("Acceptance criteria: sessions are stored in Postgres.");
    const brief = await buildBrief("PLAT-33510");
    assert.equal(brief.verdictStale, true);
    issue.fields.description = adf("Acceptance criteria: the service must use Redis for sessions.");
  });

  it("posts a Jira comment on request", async () => {
    const result = await postComment("PLAT-33510", { note: "Please fix before sprint review" });
    assert.equal(comments.length, 1);
    assert.match(comments[0], /Drift confirmed/);
    assert.match(comments[0], /Please fix before sprint review/);
    assert.equal(result.brief.savedVerdict.commented, true);
  });

  it("rejects unknown verdicts", async () => {
    await assert.rejects(recordVerdict("PLAT-33510", { status: "bogus" }), /Unknown verdict/);
  });
});
