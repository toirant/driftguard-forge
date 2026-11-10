import { kvs } from "@forge/kvs";

const keyFor = (issueKey) => `verdict:${issueKey}`;

export async function loadVerdict(issueKey) {
  try {
    return (await kvs.get(keyFor(issueKey))) || null;
  } catch (error) {
    console.log(`KVS get failed for ${issueKey}: ${error.message}`);
    return null;
  }
}

export async function saveVerdict(issueKey, verdict) {
  const record = {
    status: verdict.status,
    note: verdict.note || "",
    checkedAt: new Date().toISOString(),
    flaggedClaims: verdict.flaggedClaims || [],
  };
  await kvs.set(keyFor(issueKey), record);
  return record;
}
