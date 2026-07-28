import {
  Alert,
  Box,
  Button,
  Chip,
  Collapse,
  Divider,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  Eye,
  FileWarning,
  GitBranch,
  ListChecks,
  RefreshCw,
  Sparkles,
  Target,
  WandSparkles,
} from "lucide-react";
import { useState } from "react";
import { useAppDispatch } from "../../app/hooks";
import { pushToast } from "../../app/uiSlice";
import { Mono } from "../../components/ui/Mono";
import { SeverityChip } from "../../components/ui/SeverityChip";
import { elevation } from "../../theme/tokens";
import type { AISessionResult, IntakeAnalysisResult } from "../../types/ai";

interface Props {
  analysis: IntakeAnalysisResult | AISessionResult;
  /** Only meaningful while the complaint form is still editable (Create Complaint page). */
  onApplyToForm?: () => void;
  /** Only meaningful once a complaint exists and can be re-analyzed. */
  onRegenerate?: () => void;
  regenerating?: boolean;
}

/** Collapsible section shell with a title, optional emoji, and header actions
 * (Copy text / Apply to record / View references) — per-section, not just a global toolbar. */
function Section({
  title,
  emoji,
  icon: Icon,
  defaultOpen = true,
  actions,
  children,
}: {
  title: string;
  emoji?: string;
  icon: typeof Sparkles;
  defaultOpen?: boolean;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Box
      sx={{
        mb: 1.5,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 1.5,
        overflow: "hidden",
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.75}
        onClick={() => setOpen((v) => !v)}
        sx={{
          px: 1.25,
          py: 0.875,
          cursor: "pointer",
          bgcolor: "action.hover",
          userSelect: "none",
        }}
      >
        {emoji ? (
          <Box component="span" sx={{ fontSize: "0.875rem", lineHeight: 1 }} aria-hidden>
            {emoji}
          </Box>
        ) : (
          <Icon size={14} />
        )}
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "0.75rem", flex: 1 }}>
          {title}
        </Typography>
        {actions && (
          <Stack direction="row" spacing={0.5} onClick={(e) => e.stopPropagation()}>
            {actions}
          </Stack>
        )}
        <ChevronDown
          size={14}
          style={{ transition: "transform 150ms ease-out", transform: open ? "rotate(180deg)" : "none" }}
        />
      </Stack>
      <Collapse in={open}>
        <Box sx={{ p: 1.25 }}>{children}</Box>
      </Collapse>
    </Box>
  );
}

/** Small text-button header action, matching the brief's `[Copy text]` bracket-link convention. */
function HeaderAction({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="tw:cursor-pointer tw:border-0 tw:bg-transparent tw:p-0 tw:font-mono tw:text-[10px] tw:font-medium tw:text-blue-600 tw:hover:underline tw:dark:text-blue-400"
    >
      [{label}]
    </button>
  );
}

/** Dense metric card for the risk-score breakdown grid — numerical x/5, not a gauge. */
function RiskMetricCard({ label, value }: { label: string; value: number }) {
  const pct = (value / 5) * 100;
  const color = value >= 4 ? "#dc2626" : value >= 3 ? "#d97706" : "#059669";
  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        p: 1,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 1.5,
      }}
    >
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: "block", fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.03em", mb: 0.5 }}
        noWrap
      >
        {label}
      </Typography>
      <Mono sx={{ fontSize: "1.125rem", fontWeight: 700, color }}>
        {value}
        <Box component="span" sx={{ fontSize: "0.75rem", fontWeight: 500, color: "text.secondary" }}>
          /5
        </Box>
      </Mono>
      <Box sx={{ mt: 0.5, height: 3, borderRadius: 3, bgcolor: "action.hover", overflow: "hidden" }}>
        <Box sx={{ width: `${pct}%`, height: "100%", bgcolor: color, transition: "width 200ms ease-out" }} />
      </Box>
    </Box>
  );
}

/** Confidence rendered as a labeled technical progress bar, not a vague adjective. */
function ConfidenceBar({ confidence }: { confidence: number }) {
  const pct = Math.round(confidence * 100);
  return (
    <Box sx={{ mt: 1 }}>
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.375 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.6875rem" }}>
          Confidence Score
        </Typography>
        <Mono sx={{ fontSize: "0.6875rem", fontWeight: 700 }}>{pct}%</Mono>
      </Stack>
      <Box sx={{ height: 4, borderRadius: 3, bgcolor: "action.hover", overflow: "hidden" }}>
        <Box
          sx={{
            width: `${pct}%`,
            height: "100%",
            bgcolor: pct >= 70 ? "#059669" : pct >= 40 ? "#d97706" : "#dc2626",
            transition: "width 200ms ease-out",
          }}
        />
      </Box>
    </Box>
  );
}

export function AICopilotSummaryPanel({ analysis, onApplyToForm, onRegenerate, regenerating }: Props) {
  const dispatch = useAppDispatch();
  const [applied, setApplied] = useState(false);

  const copyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(analysis, null, 2));
    dispatch(pushToast({ severity: "success", message: "AI output copied as JSON." }));
  };

  const copyText = (label: string, text: string) => {
    navigator.clipboard.writeText(text);
    dispatch(pushToast({ severity: "success", message: `${label} copied.` }));
  };

  const handleApply = () => {
    onApplyToForm?.();
    setApplied(true);
    dispatch(pushToast({ severity: "success", message: "AI extraction applied to the form." }));
  };

  const risk = analysis.risk_assessment;

  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 2,
        p: 2,
        boxShadow: (theme) => (theme.palette.mode === "dark" ? elevation.dark : elevation.light),
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
        <Stack direction="row" alignItems="center" spacing={0.75}>
          <Box component="span" sx={{ fontSize: "1.0625rem", lineHeight: 1 }} aria-hidden>
            🤖
          </Box>
          <Typography variant="h5" sx={{ fontSize: "0.875rem", fontWeight: 700 }}>
            AI Copilot Risk Assessment
          </Typography>
        </Stack>
        {risk && <SeverityChip severity={risk.severity_classification} />}
      </Stack>

      <Stack direction="row" spacing={0.75} sx={{ mb: 1.75 }}>
        {onApplyToForm && (
          <Button
            size="small"
            variant={applied ? "outlined" : "contained"}
            startIcon={applied ? <Check size={12} /> : <WandSparkles size={12} />}
            onClick={handleApply}
            sx={{ fontSize: "0.75rem" }}
          >
            {applied ? "Applied" : "Apply to Form"}
          </Button>
        )}
        {onRegenerate && (
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            startIcon={<RefreshCw size={12} className={regenerating ? "spin" : undefined} />}
            onClick={onRegenerate}
            disabled={regenerating}
            sx={{ fontSize: "0.75rem" }}
          >
            {regenerating ? "Regenerating…" : "Regenerate"}
          </Button>
        )}
        <Tooltip title="Copy full AI output as JSON">
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            startIcon={<Copy size={12} />}
            onClick={copyJson}
            sx={{ fontSize: "0.75rem" }}
          >
            Copy JSON
          </Button>
        </Tooltip>
      </Stack>

      {!analysis.completeness?.is_complete && (
        <Alert
          severity="warning"
          variant="outlined"
          icon={<FileWarning size={14} />}
          sx={{ mb: 1.75, fontSize: "0.75rem", py: 0.25 }}
        >
          <Typography variant="body2" fontWeight={700} sx={{ fontSize: "0.75rem" }}>
            ⚠️ Missing information
          </Typography>
          <Typography variant="body2" sx={{ fontSize: "0.75rem" }}>
            {analysis.completeness?.missing_fields.join(", ") || "Some fields could not be extracted."}
          </Typography>
        </Alert>
      )}

      {analysis.summary && (
        <Section
          title="Summary"
          emoji="📝"
          icon={ListChecks}
          actions={<HeaderAction label="Copy text" onClick={() => copyText("Summary", analysis.summary!)} />}
        >
          <Typography variant="body2" color="text.secondary">
            {analysis.summary}
          </Typography>
        </Section>
      )}

      {risk && (
        <Section
          title="Risk Score Breakdown"
          emoji={risk.severity_classification === "critical" ? "🚨" : "⚠️"}
          icon={AlertTriangle}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Composite Risk Score
            </Typography>
            <Mono sx={{ fontSize: "0.9375rem", fontWeight: 700 }}>
              {risk.risk_score}
              <Box component="span" sx={{ fontSize: "0.6875rem", fontWeight: 500, color: "text.secondary" }}>
                {" "}
                / 125
              </Box>
            </Mono>
          </Stack>

          <Stack direction="row" spacing={1}>
            <RiskMetricCard label="Severity" value={risk.patient_safety_impact} />
            <RiskMetricCard label="Detectability" value={risk.detectability} />
            <RiskMetricCard label="Likelihood" value={risk.likelihood_of_recurrence} />
          </Stack>

          <ConfidenceBar confidence={risk.confidence} />

          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.25 }}>
            {risk.reasoning}
          </Typography>
        </Section>
      )}

      {analysis.duplicate_matches.length > 0 && (
        <Section title="Duplicate Matches" emoji="🔗" icon={GitBranch}>
          <Stack spacing={0.75}>
            {analysis.duplicate_matches.map((m) => {
              const isHighConfidence = m.similarity_score >= 0.85;
              return (
                <Box
                  key={m.complaint_id}
                  sx={{
                    p: 1,
                    borderRadius: 1,
                    bgcolor: isHighConfidence
                      ? (theme) => (theme.palette.mode === "dark" ? "rgba(251,191,36,0.1)" : "rgba(217,119,6,0.06)")
                      : "action.hover",
                    border: isHighConfidence ? "1px solid" : "none",
                    borderColor: (theme) =>
                      theme.palette.mode === "dark" ? "rgba(251,191,36,0.3)" : "rgba(217,119,6,0.25)",
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Mono sx={{ fontWeight: 600 }}>{m.complaint_number || m.complaint_id.slice(0, 8)}</Mono>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <Chip
                        size="small"
                        label={`${Math.round(m.similarity_score * 100)}% match`}
                        color={isHighConfidence ? "warning" : "default"}
                        variant={isHighConfidence ? "filled" : "outlined"}
                        sx={{ fontWeight: isHighConfidence ? 700 : 500 }}
                      />
                      <Tooltip title="View complaint">
                        <IconButton
                          size="small"
                          component="a"
                          href={`/complaints/${m.complaint_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Eye size={13} />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Stack>
                  <Typography variant="caption" color="text.secondary">
                    {m.reasoning}
                  </Typography>
                </Box>
              );
            })}
          </Stack>
        </Section>
      )}

      {analysis.root_cause_suggestion && (
        <Section
          title="Root Cause Analysis"
          emoji="🎯"
          icon={Target}
          actions={
            <HeaderAction
              label="Copy text"
              onClick={() => copyText("Root cause", analysis.root_cause_suggestion!)}
            />
          }
        >
          <Typography variant="body2" color="text.secondary">
            {analysis.root_cause_suggestion}
          </Typography>
        </Section>
      )}

      {analysis.capa_suggestions.length > 0 && (
        <Section title="Suggested CAPA" emoji="✅" icon={ListChecks}>
          <Stack spacing={0.75}>
            {analysis.capa_suggestions.map((c, i) => (
              <Box
                key={i}
                sx={{
                  pl: 1.25,
                  py: 0.5,
                  borderLeft: "3px solid",
                  borderLeftColor: c.capa_type === "corrective" ? "warning.main" : "success.main",
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Chip
                    size="small"
                    label={c.capa_type === "corrective" ? "🛠️ Corrective" : "🛡️ Preventive"}
                    color={c.capa_type === "corrective" ? "warning" : "success"}
                    variant="outlined"
                    sx={{ mb: 0.375, fontWeight: 600 }}
                  />
                  <HeaderAction label="Copy text" onClick={() => copyText("CAPA", c.description)} />
                </Stack>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.description}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {c.rationale}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Section>
      )}

      {analysis.recommended_next_actions.length > 0 && (
        <Box>
          <Divider sx={{ mb: 1.5 }} />
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "0.75rem", mb: 0.875 }}>
            👉 Recommended Next Actions
          </Typography>
          <Stack component="ul" sx={{ pl: 2.25, m: 0 }} spacing={0.375}>
            {analysis.recommended_next_actions.map((action, i) => (
              <Typography component="li" variant="body2" color="text.secondary" key={i}>
                {action}
              </Typography>
            ))}
          </Stack>
        </Box>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin { animation: spin 700ms linear infinite; }
      `}</style>
    </Paper>
  );
}
