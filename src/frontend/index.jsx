import React, { useCallback, useEffect, useState } from "react";
import ForgeReconciler, {
  Box,
  Button,
  Heading,
  Inline,
  Link,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Strong,
  Text,
  TextArea,
} from "@forge/react";
import { invoke, view } from "@forge/bridge";
import { STATUS_LABELS } from "../lib/alignment.js";
import { inputValue } from "../lib/input.js";

const APPEARANCE = {
  aligned: "success",
  "possible-drift": "removed",
  drifted: "removed",
  "needs-review": "default",
  "needs-update": "moved",
  dismissed: "default",
  "no-linked-decision": "inprogress",
};

const formatTime = (iso) => {
  if (!iso) return "";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString();
};

const App = () => {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [brief, setBrief] = useState(null);
  const [error, setError] = useState(null);
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const context = await view.getContext();
      const issueKey = context?.extension?.issue?.key;
      const result = await invoke("getBrief", { issueKey, includeGraph: false });
      setBrief(result);
    } catch (err) {
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (name, resolverName, payload, successMessage) => {
    if (!brief?.issueKey) return;
    setBusy(name);
    setNotice(null);
    setError(null);
    try {
      const result = await invoke(resolverName, { issueKey: brief.issueKey, ...payload });
      setBrief(result.brief);
      setNotice(successMessage);
      return true;
    } catch (err) {
      setError(err?.message || String(err));
      return false;
    } finally {
      setBusy(null);
    }
  };

  const save = async (status) => {
    const ok = await run(
      status,
      "saveVerdict",
      { status, note },
      `Saved “${STATUS_LABELS[status] || status}” for ${brief.issueKey}. It will still be here after a reload.`
    );
    if (ok) setNote("");
  };

  const comment = async () => {
    const ok = await run("comment", "postComment", { note }, `Posted a comment on ${brief.issueKey}.`);
    if (ok) setNote("");
  };

  if (loading) {
    return (
      <Box padding="space.200">
        <Inline space="space.100" alignBlock="center">
          <Spinner size="medium" />
          <Text>Reading the work item and its linked decisions…</Text>
        </Inline>
      </Box>
    );
  }

  if (error && !brief) {
    return (
      <Box padding="space.200">
        <SectionMessage appearance="error" title="Could not load Driftguard">
          <Text>{error}</Text>
          <Text>
            This usually means the app is missing access to this work item or to Confluence. Try
            again, or ask a site admin to check the app&apos;s permissions.
          </Text>
        </SectionMessage>
        <Box paddingBlockStart="space.100">
          <Button onClick={load}>Try again</Button>
        </Box>
      </Box>
    );
  }

  const status = brief?.alignment?.status || "needs-review";
  const label = STATUS_LABELS[status] || status;
  const saved = brief?.savedVerdict;
  const hasDecision = status !== "no-linked-decision";
  const disabled = Boolean(busy);
  const pageErrors = (brief?.pages || []).filter((page) => page.error);

  return (
    <Box padding="space.200">
      <Stack space="space.150">
        <Inline space="space.100" alignBlock="center" spread="space-between">
          <Heading size="medium">Driftguard</Heading>
          <Lozenge appearance={APPEARANCE[status] || "default"} isBold>
            {label}
          </Lozenge>
        </Inline>
        <Text>
          <Strong>{brief?.issueKey}</Strong> {brief?.summary} · {brief?.status}
        </Text>
        <Text>{brief?.alignment?.summary}</Text>

        {error ? (
          <SectionMessage appearance="error" title="That did not work">
            <Text>{error}</Text>
          </SectionMessage>
        ) : null}
        {notice ? (
          <SectionMessage appearance="confirmation" title="Done">
            <Text>{notice}</Text>
          </SectionMessage>
        ) : null}

        {!hasDecision ? (
          <SectionMessage appearance="information" title="No decision linked yet">
            <Text>
              Add a link to the approved Confluence decision (ADR, RFC or design page) as a web
              link on this work item, or paste its URL in the description. Driftguard will check
              the ticket against it.
            </Text>
          </SectionMessage>
        ) : null}

        <Heading size="small">Linked decisions</Heading>
        {brief?.pages?.length ? (
          brief.pages.map((page) => (
            <Text key={page.url || page.title}>
              {page.url ? <Link href={page.url}>{page.title}</Link> : page.title}
            </Text>
          ))
        ) : (
          <Text>None.</Text>
        )}
        {pageErrors.length ? (
          <SectionMessage appearance="warning" title="Some pages could not be read">
            {pageErrors.map((page) => (
              <Text key={page.url || page.title}>
                {page.title}: {page.error}
              </Text>
            ))}
          </SectionMessage>
        ) : null}

        {brief?.alignment?.flags?.length ? (
          <Stack space="space.050">
            <Heading size="small">Flagged claims</Heading>
            {brief.alignment.flags.map((flag) => (
              <Text key={`${flag.term}-${flag.decisionClaim}`}>
                Decision says “{flag.decisionClaim}”; the work item says “{flag.issueClaim}”.
              </Text>
            ))}
          </Stack>
        ) : null}

        {hasDecision && brief?.alignment?.weakClaims?.length ? (
          <Stack space="space.050">
            <Heading size="small">Decision points the ticket does not mention</Heading>
            {brief.alignment.weakClaims.slice(0, 3).map((row) => (
              <Text key={row.claim}>• {row.claim}</Text>
            ))}
          </Stack>
        ) : null}

        <Heading size="small">Team verdict</Heading>
        {saved ? (
          <Stack space="space.050">
            <Inline space="space.100" alignBlock="center">
              <Lozenge appearance={APPEARANCE[saved.status] || "default"}>
                {STATUS_LABELS[saved.status] || saved.status}
              </Lozenge>
              <Text>saved {formatTime(saved.checkedAt)}</Text>
            </Inline>
            {saved.note ? <Text>“{saved.note}”</Text> : null}
            {brief.verdictStale ? (
              <SectionMessage appearance="warning" title="Verdict may be out of date">
                <Text>
                  The work item or the decision page changed after this verdict was saved. Review it
                  again and save a new verdict.
                </Text>
              </SectionMessage>
            ) : null}
          </Stack>
        ) : (
          <Text>No verdict saved yet. Choose one below after you review the flags.</Text>
        )}

        <Text>Note (optional, used for the verdict and for the comment)</Text>
        <TextArea
          name="note"
          value={note}
          onChange={(event) => setNote(inputValue(event))}
          placeholder="Why do you think so?"
          isDisabled={disabled}
        />
        <Inline space="space.100" shouldWrap>
          <Button appearance="danger" isDisabled={disabled} onClick={() => save("drifted")}>
            {busy === "drifted" ? "Saving…" : "Confirm drift"}
          </Button>
          <Button appearance="primary" isDisabled={disabled} onClick={() => save("aligned")}>
            {busy === "aligned" ? "Saving…" : "Mark aligned"}
          </Button>
          <Button isDisabled={disabled} onClick={() => save("needs-update")}>
            {busy === "needs-update" ? "Saving…" : "Needs update"}
          </Button>
          <Button isDisabled={disabled} onClick={() => save("dismissed")}>
            {busy === "dismissed" ? "Saving…" : "Dismiss"}
          </Button>
        </Inline>
        <Inline space="space.100" shouldWrap>
          <Button isDisabled={disabled} onClick={comment}>
            {busy === "comment" ? "Posting…" : "Post Jira comment"}
          </Button>
          <Button appearance="subtle" isDisabled={disabled} onClick={load}>
            Re-check
          </Button>
        </Inline>

        {brief?.history?.length ? (
          <Stack space="space.050">
            <Heading size="small">Verdict history</Heading>
            {brief.history.slice(0, 5).map((entry) => (
              <Text key={entry.checkedAt}>
                {STATUS_LABELS[entry.status] || entry.status} · {formatTime(entry.checkedAt)}
                {entry.note ? ` · ${entry.note}` : ""}
              </Text>
            ))}
          </Stack>
        ) : null}
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
