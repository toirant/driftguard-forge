import Resolver from "@forge/resolver";
import { buildBrief, postComment, recordVerdict } from "../lib/brief.js";

const resolver = new Resolver();

function issueKeyFrom(payload, context) {
  return (
    payload?.issueKey ||
    context?.extension?.issue?.key ||
    context?.extension?.issueKey
  );
}

resolver.define("getBrief", async ({ payload, context }) => {
  const issueKey = issueKeyFrom(payload, context);
  if (!issueKey) {
    throw new Error("No issue key was provided.");
  }
  return buildBrief(issueKey, {
    includeGraph: Boolean(payload?.includeGraph),
    cloudId: context?.cloudId || context?.siteUrl,
  });
});

resolver.define("runCheck", async ({ payload, context }) => {
  const issueKey = issueKeyFrom(payload, context);
  if (!issueKey) {
    throw new Error("No issue key was provided.");
  }
  return buildBrief(issueKey, { includeGraph: false });
});

resolver.define("saveVerdict", async ({ payload, context }) => {
  const issueKey = issueKeyFrom(payload, context);
  if (!issueKey) {
    throw new Error("No issue key was provided.");
  }
  if (!payload?.status) {
    throw new Error("A verdict status is required.");
  }
  return recordVerdict(issueKey, {
    status: payload.status,
    note: payload.note || "",
    comment: false,
  });
});

resolver.define("postComment", async ({ payload, context }) => {
  const issueKey = issueKeyFrom(payload, context);
  if (!issueKey) {
    throw new Error("No issue key was provided.");
  }
  return postComment(issueKey, { note: payload?.note || "" });
});

export const handler = resolver.getDefinitions();
