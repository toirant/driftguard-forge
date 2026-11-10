import React, { useCallback, useEffect, useState } from "react";
import ForgeReconciler, {
  Box,
  Button,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Text,
  TextArea,
} from "@forge/react";
import { invoke, view } from "@forge/bridge";
import { STATUS_LABELS } from "../lib/alignment.js";

const APPEARANCE = {
  aligned: "success",
  "possible-drift": "removed",
  drifted: "removed",
  "needs-review": "default",
  "needs-update": "moved",
  "no-linked-decision": "inprogress",
};

const App = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  const save = async (status) => {
    if (!brief?.issueKey) return;
    setSaving(true);
    setNotice(null);
    setError(null);
    try {
      const result = await invoke("saveVerdict", {
        issueKey: brief.issueKey,
        status,
        note,
      });
      setBrief(result.brief);
      setNotice(`Saved verdict and commented on ${brief.issueKey}.`);
      setNote("");
    } catch (err) {
      setError(err?.message || String(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box padding="space.200">
        <Inline space="space.100" alignBlock="center">
          <Spinner size="medium" />
          <Text>Building the alignment brief…</Text>
        </Inline>
      </Box>
    );
  }

  if (error && !brief) {
    return (
      <Box padding="space.200">
        <SectionMessage appearance="error" title="Could not load Driftguard">
          <Text>{error}</Text>
        </SectionMessage>
        <Box paddingBlockStart="space.100">
          <Button onClick={load}>Try again</Button>
        </Box>
      </Box>
    );
  }

  const status = brief?.alignment?.status || "needs-review";
  const appearance = APPEARANCE[status] || "default";
  const label = STATUS_LABELS[status] || status;

  return (
    <Box padding="space.200">
      <Stack space="space.150">
        <Inline space="space.100" alignBlock="center" spread="space-between">
          <Heading size="medium">Driftguard</Heading>
          <Lozenge appearance={appearance} isBold>
            {label}
          </Lozenge>
        </Inline>
        <Text>
          {brief?.issueKey}: {brief?.summary} · {brief?.status}
        </Text>
        <Text>{brief?.alignment?.summary}</Text>

        {error ? (
          <SectionMessage appearance="error" title="Something went wrong">
            <Text>{error}</Text>
          </SectionMessage>
        ) : null}
        {notice ? (
          <SectionMessage appearance="confirmation" title="Saved">
            <Text>{notice}</Text>
          </SectionMessage>
        ) : null}

        <Heading size="small">Linked decisions</Heading>
        {brief?.pages?.length ? (
          brief.pages.map((page) => (
            <Text key={page.url || page.title}>
              {page.title}
              {page.error ? ` — ${page.error}` : ""}
            </Text>
          ))
        ) : (
          <Text>No Confluence decision pages are linked on this work item yet.</Text>
        )}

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

        {brief?.savedVerdict ? (
          <Text>
            Last verdict: {STATUS_LABELS[brief.savedVerdict.status] || brief.savedVerdict.status}
            {brief.savedVerdict.checkedAt ? ` at ${brief.savedVerdict.checkedAt}` : ""}.
          </Text>
        ) : null}

        <Text>Note (optional)</Text>
        <TextArea
          name="note"
          value={note}
          onChange={setNote}
          placeholder="Add a short note for the Jira comment"
          isDisabled={saving}
        />
        <Inline space="space.100">
          <Button appearance="primary" isDisabled={saving} onClick={() => save("aligned")}>
            Mark aligned
          </Button>
          <Button isDisabled={saving} onClick={() => save("needs-update")}>
            Needs update
          </Button>
          <Button appearance="danger" isDisabled={saving} onClick={() => save("possible-drift")}>
            Flag drift
          </Button>
          <Button appearance="subtle" isDisabled={saving} onClick={load}>
            Refresh
          </Button>
        </Inline>
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
