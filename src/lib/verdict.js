import { FINGERPRINT_VERSION, STATUS_LABELS, VERDICT_STATUSES } from "./alignment.js";

export const HISTORY_LIMIT = 10;

export function validateVerdictStatus(status) {
  if (!VERDICT_STATUSES.includes(status)) {
    throw new Error(
      `Unknown verdict "${status}". Use one of: ${VERDICT_STATUSES.join(", ")}.`
    );
  }
  return status;
}

export function cleanNote(note) {
  return String(note || "").replace(/\s+/g, " ").trim().slice(0, 500);
}

/** Newest first, capped. */
export function appendHistory(history, record, limit = HISTORY_LIMIT) {
  const entry = {
    status: record.status,
    note: record.note || "",
    checkedAt: record.checkedAt,
  };
  return [entry, ...(Array.isArray(history) ? history : [])].slice(0, limit);
}

/** A saved verdict is stale when the issue or the decision text changed after it. */
export function isStale(savedVerdict, currentFingerprint) {
  const saved = savedVerdict?.fingerprint;
  // Verdicts saved with an older fingerprint format cannot be compared; treat as not stale.
  if (!saved || !currentFingerprint || !saved.startsWith(`${FINGERPRINT_VERSION}:`)) return false;
  return saved !== currentFingerprint;
}

export function buildComment({ verdict, alignment, note }) {
  const label = STATUS_LABELS[verdict?.status] || STATUS_LABELS[alignment?.status] || "Reviewed";
  const flagText = (alignment?.flags || [])
    .map((flag) => `decision says "${flag.decisionClaim}" but the work item says "${flag.issueClaim}"`)
    .join("; ");
  return [
    `Driftguard: ${label}.`,
    cleanNote(note) || cleanNote(verdict?.note) || alignment?.summary || "",
    flagText ? `Flagged: ${flagText}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}
