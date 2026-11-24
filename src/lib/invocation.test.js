import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cloudIdFrom, issueKeyFrom, moduleKeyFrom } from "./invocation.js";

const CLOUD = "7607d59e-650b-4c16-adcf-c19d17c915ac";

describe("issueKeyFrom", () => {
  it("reads and normalises the input", () => {
    assert.equal(issueKeyFrom({ issueKey: " plat-33510 " }), "PLAT-33510");
  });
  it("falls back to the Jira context", () => {
    assert.equal(issueKeyFrom({ context: { jira: { issueKey: "PLAT-1" } } }), "PLAT-1");
  });
  it("rejects values that are not issue keys", () => {
    assert.equal(issueKeyFrom({ issueKey: "the redis ticket" }), undefined);
    assert.equal(issueKeyFrom({}), undefined);
  });
});

describe("moduleKeyFrom", () => {
  it("prefers the payload context, then the function context", () => {
    assert.equal(moduleKeyFrom({ context: { moduleKey: "flag-drift" } }, { moduleKey: "x" }), "flag-drift");
    assert.equal(moduleKeyFrom({}, { moduleKey: "list-stakeholders" }), "list-stakeholders");
  });
});

describe("cloudIdFrom", () => {
  it("uses the payload context when present", () => {
    assert.equal(cloudIdFrom({ context: { cloudId: CLOUD } }), CLOUD);
  });
  it("falls back to installation contexts", () => {
    assert.equal(cloudIdFrom({}, { installation: { contexts: [{ cloudId: CLOUD }] } }), CLOUD);
  });
  it("falls back to the install context ARI", () => {
    assert.equal(cloudIdFrom({}, { installContext: `ari:cloud:jira::site/${CLOUD}` }), CLOUD);
    assert.equal(cloudIdFrom({}, {}), undefined);
  });
});
