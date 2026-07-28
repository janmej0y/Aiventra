import { Autocomplete, Box, Paper, Stack, TextField } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { useState } from "react";
import { aiApi } from "../../api/endpoints/ai";
import { complaintsApi } from "../../api/endpoints/complaints";
import { useAppDispatch } from "../../app/hooks";
import { pushToast } from "../../app/uiSlice";
import { EmptyState } from "../../components/ui/EmptyState";
import { PageHeader } from "../../components/ui/PageHeader";
import { AICopilotSummaryPanel } from "./AICopilotSummaryPanel";
import { CopilotAskBox } from "./CopilotAskBox";

export default function CopilotPage() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: list } = useQuery({
    queryKey: ["complaints", "picker"],
    queryFn: () => complaintsApi.list({ page: 1, page_size: 100 }),
  });

  const { data: sessions } = useQuery({
    queryKey: ["ai-sessions", selectedId],
    queryFn: () => aiApi.listSessions(selectedId!),
    enabled: !!selectedId,
  });

  const runAnalysis = useMutation({
    mutationFn: () => aiApi.analyzeComplaint(selectedId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-sessions", selectedId] });
      dispatch(pushToast({ severity: "success", message: "AI analysis complete." }));
    },
    onError: () => dispatch(pushToast({ severity: "error", message: "AI analysis failed." })),
  });

  const latest = sessions?.[0];

  return (
    <Box>
      <PageHeader
        title="AI Copilot"
        subtitle="Select a complaint to review its AI analysis or ask a question grounded in its record"
      />

      <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, mb: 3 }}>
        <Autocomplete
          options={list?.items ?? []}
          getOptionLabel={(o) => `${o.complaint_number} — ${o.customer_name ?? "Unknown customer"}`}
          onChange={(_, value) => setSelectedId(value?.id ?? null)}
          renderInput={(params) => (
            <TextField {...params} size="small" label="Select a complaint" placeholder="Search by complaint number…" />
          )}
        />
      </Paper>

      {!selectedId && (
        <EmptyState
          icon={Sparkles}
          tone="blue"
          title="No complaint selected"
          description="Choose a complaint above to view its AI-generated summary, risk assessment, and root cause analysis, or ask the Copilot a question."
        />
      )}

      {selectedId && !latest && (
        <EmptyState
          icon={Sparkles}
          tone="blue"
          title="No AI analysis yet"
          description="Run the AI pipeline to get an extraction summary, risk assessment, root cause suggestion, and CAPA recommendations for this complaint."
          actionLabel={runAnalysis.isPending ? "Analyzing…" : "Run AI Analysis"}
          onAction={() => runAnalysis.mutate()}
          actionDisabled={runAnalysis.isPending}
        />
      )}

      {selectedId && latest && (
        <Stack spacing={3}>
          <AICopilotSummaryPanel
            analysis={latest}
            onRegenerate={() => runAnalysis.mutate()}
            regenerating={runAnalysis.isPending}
          />
          <CopilotAskBox complaintId={selectedId} />
        </Stack>
      )}
    </Box>
  );
}
