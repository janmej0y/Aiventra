import {
  Box,
  Button,
  Chip,
  Grid,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { aiApi } from "../../api/endpoints/ai";
import { complaintsApi } from "../../api/endpoints/complaints";
import { useAppDispatch } from "../../app/hooks";
import { pushToast } from "../../app/uiSlice";
import { Mono } from "../../components/ui/Mono";
import { PageHeader } from "../../components/ui/PageHeader";
import { SeverityChip } from "../../components/ui/SeverityChip";
import { StatusChip } from "../../components/ui/StatusChip";
import { elevation } from "../../theme/tokens";
import { AICopilotSummaryPanel } from "../copilot/AICopilotSummaryPanel";
import {
  COMPLAINT_STATUS_LABELS,
  COMPLAINT_TYPE_LABELS,
  type ComplaintStatus,
} from "../../types/enums";
import { ComplaintDetailSkeleton } from "./ComplaintDetailSkeleton";
import { ComplaintTimeline } from "./ComplaintTimeline";
import { CopilotAskBox } from "../copilot/CopilotAskBox";

const NEXT_STATUS_OPTIONS: Record<ComplaintStatus, ComplaintStatus[]> = {
  draft: ["pending_triage"],
  pending_triage: ["pending_information", "under_investigation"],
  pending_information: ["pending_triage"],
  under_investigation: ["pending_capa", "closed"],
  pending_capa: ["closed"],
  closed: ["reopened"],
  reopened: ["under_investigation"],
};

export default function ComplaintDetailPage() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState(0);

  const { data: complaint, isLoading } = useQuery({
    queryKey: ["complaint", id],
    queryFn: () => complaintsApi.get(id!),
    enabled: !!id,
  });

  const { data: sessions } = useQuery({
    queryKey: ["ai-sessions", id],
    queryFn: () => aiApi.listSessions(id!),
    enabled: !!id,
  });

  const { data: history } = useQuery({
    queryKey: ["complaint-history", id],
    queryFn: () => complaintsApi.history(id!),
    enabled: !!id,
  });

  const { data: capas } = useQuery({
    queryKey: ["complaint-capas", id],
    queryFn: () => complaintsApi.capas(id!),
    enabled: !!id,
  });

  const updateStatus = useMutation({
    mutationFn: (status: ComplaintStatus) => complaintsApi.update(id!, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaint", id] });
      queryClient.invalidateQueries({ queryKey: ["complaint-history", id] });
      dispatch(pushToast({ severity: "success", message: "Status updated." }));
    },
    onError: () => dispatch(pushToast({ severity: "error", message: "Could not update status." })),
  });

  const runAnalysis = useMutation({
    mutationFn: () => aiApi.analyzeComplaint(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-sessions", id] });
      dispatch(pushToast({ severity: "success", message: "AI analysis complete." }));
    },
    onError: () => dispatch(pushToast({ severity: "error", message: "AI analysis failed." })),
  });

  if (isLoading || !complaint) {
    return <ComplaintDetailSkeleton />;
  }

  const latestSession = sessions?.[0];
  const nextStatuses = NEXT_STATUS_OPTIONS[complaint.status] ?? [];

  return (
    <Box>
      <PageHeader
        title={complaint.complaint_number}
        subtitle={complaint.description.slice(0, 120)}
        actions={
          <>
            <SeverityChip severity={complaint.severity} />
            <StatusChip status={complaint.status} />
          </>
        }
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper
            variant="outlined"
            sx={{
              borderRadius: 2,
              mb: 3,
              animation: "aiventra-card-in 350ms ease-out 60ms both",
              transition: "box-shadow 150ms ease-out",
              "&:hover": { boxShadow: (theme) => (theme.palette.mode === "dark" ? elevation.dark : elevation.light) },
            }}
          >
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              variant="scrollable"
              scrollButtons="auto"
              allowScrollButtonsMobile
              sx={{ px: { xs: 1, sm: 2 }, borderBottom: "1px solid", borderColor: "divider" }}
            >
              <Tab label="Overview" />
              <Tab label="Timeline" />
              <Tab label="CAPA" />
              <Tab label="AI Analysis History" />
            </Tabs>

            <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
              {tab === 0 && (
                <Grid container spacing={2}>
                  <DetailField label="Customer" value={complaint.customer?.name} />
                  <DetailField label="Product" value={complaint.product?.name} />
                  <DetailField label="Batch/Lot Number" value={complaint.batch_lot_number} mono />
                  <DetailField label="Manufacturing Date" value={complaint.manufacturing_date} mono />
                  <DetailField label="Expiry Date" value={complaint.expiry_date} mono />
                  <DetailField label="Quantity Affected" value={complaint.quantity_affected ? `${complaint.quantity_affected} ${complaint.quantity_unit ?? ""}` : null} />
                  <DetailField label="Complaint Type" value={COMPLAINT_TYPE_LABELS[complaint.complaint_type]} />
                  <DetailField label="Complaint Date" value={complaint.complaint_date} mono />
                  <Grid size={12}>
                    <Typography variant="caption" color="text.secondary">Description</Typography>
                    <Typography variant="body2">{complaint.description}</Typography>
                  </Grid>
                </Grid>
              )}

              {tab === 1 && <ComplaintTimeline history={history ?? []} />}

              {tab === 2 && (
                <Stack spacing={1.5}>
                  {(capas ?? []).length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                      No CAPA records yet. Run AI analysis to get suggestions, or add one manually.
                    </Typography>
                  )}
                  {(capas ?? []).map((c) => (
                    <Paper
                      key={c.id}
                      variant="outlined"
                      sx={{
                        p: 1.5,
                        borderRadius: 1.5,
                        borderLeft: "3px solid",
                        borderLeftColor: c.capa_type === "corrective" ? "warning.main" : "success.main",
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" useFlexGap gap={0.75}>
                        <Chip
                          size="small"
                          label={c.capa_type === "corrective" ? "Corrective" : "Preventive"}
                          color={c.capa_type === "corrective" ? "warning" : "success"}
                          variant="outlined"
                        />
                        <Chip size="small" label={c.status.replace(/_/g, " ")} />
                      </Stack>
                      <Typography variant="body2" sx={{ mt: 1 }}>{c.description}</Typography>
                      {c.due_date && (
                        <Typography variant="caption" color="text.secondary">Due {c.due_date}</Typography>
                      )}
                    </Paper>
                  ))}
                </Stack>
              )}

              {tab === 3 && (
                <Stack spacing={2}>
                  {(sessions ?? []).length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                      No AI analysis has been run for this complaint yet.
                    </Typography>
                  )}
                  {(sessions ?? []).map((s) => (
                    <Typography key={s.id} variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      {new Date(s.created_at).toLocaleString()} — {s.model_used} — {s.duration_ms}ms
                    </Typography>
                  ))}
                </Stack>
              )}
            </Box>
          </Paper>

          <CopilotAskBox complaintId={complaint.id} />
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2}>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: 2,
                animation: "aiventra-card-in 350ms ease-out 120ms both",
                transition: "box-shadow 150ms ease-out",
                "&:hover": { boxShadow: (theme) => (theme.palette.mode === "dark" ? elevation.dark : elevation.light) },
              }}
            >
              <Typography variant="h6" sx={{ mb: 1.5 }}>Lifecycle</Typography>
              <TextField
                select
                size="small"
                fullWidth
                label="Update Status"
                value=""
                disabled={nextStatuses.length === 0 || updateStatus.isPending}
                onChange={(e) => updateStatus.mutate(e.target.value as ComplaintStatus)}
              >
                {nextStatuses.map((s) => (
                  <MenuItem key={s} value={s}>
                    Move to {COMPLAINT_STATUS_LABELS[s]}
                  </MenuItem>
                ))}
              </TextField>
              {!latestSession && (
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<Sparkles size={15} />}
                  sx={{ mt: 1.5 }}
                  onClick={() => runAnalysis.mutate()}
                  disabled={runAnalysis.isPending}
                >
                  {runAnalysis.isPending ? "Analyzing…" : "Run AI Analysis"}
                </Button>
              )}
            </Paper>

            {latestSession && (
              <AICopilotSummaryPanel
                analysis={latestSession}
                onRegenerate={() => runAnalysis.mutate()}
                regenerating={runAnalysis.isPending}
              />
            )}
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}

function DetailField({ label, value, mono }: { label: string; value?: string | number | null; mono?: boolean }) {
  return (
    <Grid size={{ xs: 12, sm: 6 }}>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: "block", fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.25 }}
      >
        {label}
      </Typography>
      {mono ? (
        <Mono>{value ?? "—"}</Mono>
      ) : (
        <Typography variant="body2">{value ?? "—"}</Typography>
      )}
    </Grid>
  );
}
