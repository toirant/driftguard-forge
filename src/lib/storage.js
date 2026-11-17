import { kvs } from "@forge/kvs";
import { appendHistory } from "./verdict.js";

const keyFor = (issueKey) => `verdict:${issueKey}`;
const historyKeyFor = (issueKey) => `history:${issueKey}`;

export async function loadVerdict(issueKey) {
  try {
    return (await kvs.get(keyFor(issueKey))) || null;
  } catch (error) {
    console.log(`KVS get failed for ${issueKey}: ${error.message}`);
    return null;
  }
}

export async function loadHistory(issueKey) {
  try {
    return (await kvs.get(historyKeyFor(issueKey))) || [];
  } catch (error) {
    console.log(`KVS history get failed for ${issueKey}: ${error.message}`);
    return [];
  }
}

export async function saveVerdict(issueKey, verdict) {
  const record = {
    status: verdict.status,
    note: verdict.note || "",
    checkedAt: new Date().toISOString(),
    flaggedClaims: verdict.flaggedClaims || [],
    fingerprint: verdict.fingerprint || "",
    commented: Boolean(verdict.commented),
  };
  await kvs.set(keyFor(issueKey), record);
  const history = appendHistory(await loadHistory(issueKey), record);
  await kvs.set(historyKeyFor(issueKey), history);
  return record;
}

export async function markCommented(issueKey) {
  const current = await loadVerdict(issueKey);
  if (!current) return null;
  const record = { ...current, commented: true };
  await kvs.set(keyFor(issueKey), record);
  return record;
}
