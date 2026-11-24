/**
 * Helpers for reading an action invocation. The same Forge action can be
 * called by the Drift Steward Rovo agent, a Rovo Studio custom agent, or an
 * external MCP client via rovo:mcp, so the payload context is not always the
 * same shape. These helpers read the payload first and fall back to the
 * Forge function context.
 */

const ISSUE_KEY = /^[A-Z][A-Z0-9_]+-\d+$/;

export function issueKeyFrom(payload) {
  const raw = payload?.issueKey || payload?.context?.jira?.issueKey || payload?.context?.jira?.key;
  if (!raw) return undefined;
  const key = String(raw).trim().toUpperCase();
  return ISSUE_KEY.test(key) ? key : undefined;
}

export function moduleKeyFrom(payload, context) {
  return payload?.context?.moduleKey || payload?.actionKey || context?.moduleKey;
}

/** Cloud ID from the payload, else the install context (ari:cloud:jira::site/<cloudId>). */
export function cloudIdFrom(payload, context) {
  if (payload?.context?.cloudId) return payload.context.cloudId;
  const fromInstallation = (context?.installation?.contexts || []).find((ctx) => ctx?.cloudId)?.cloudId;
  if (fromInstallation) return fromInstallation;
  const match = /site\/([0-9a-f-]{36})/i.exec(String(context?.installContext || ""));
  return match ? match[1] : undefined;
}
