import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AlertTriangle,
  Check,
  Copy,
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
import { RiskGauge } from "../../components/ui/RiskGauge";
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

function SectionTitle({
  icon: Icon,
  emoji,
  children,
}: {
  icon: typeof Sparkles;
  emoji?: string;
  children: React.ReactNode;
}) {
  return (
    <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.875 }}>
      {emoji ? (
        <Box component="span" sx={{ fontSize: "0.9375rem", lineHeight: 1 }} aria-hidden>
          {emoji}
        </Box>
      ) : (
        <Icon size={14} />
      )}
      <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "0.75rem" }}>
        {children}
      </Typography>
    </Stack>
  );
}

export function AICopilotSummaryPanel({ analysis, onApplyToForm, onRegenerate, regenerating }: Props) {
  const dispatch = useAppDispatch();
  const [applied, setApplied] = useState(false);

  const copyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(analysis, null, 2));
    dispatch(pushToast({ severity: "success", message: "AI output copied as JSON." }));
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
        <Box sx={{ mb: 1.75 }}>
          <SectionTitle icon={ListChecks} emoji="📝">Summary</SectionTitle>
          <Typography variant="body2" color="text.secondary">
            {analysis.summary}
          </Typography>
        </Box>
      )}

      {risk && (
        <Box
          sx={{
            mb: 1.75,
            ...(risk.severity_classification === "critical" && {
              p: 1.25,
              mx: -1.25,
              borderRadius: 1.5,
              bgcolor: (theme) =>
                theme.palette.mode === "dark" ? "rgba(248,113,113,0.08)" : "rgba(220,38,38,0.05)",
              border: "1px solid",
              borderColor: (theme) =>
                theme.palette.mode === "dark" ? "rgba(248,113,113,0.3)" : "rgba(220,38,38,0.25)",
            }),
          }}
        >
          <SectionTitle icon={AlertTriangle} emoji={risk.severity_classification === "critical" ? "🚨" : "⚠️"}>
            Risk Score
          </SectionTitle>
          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
            <RiskGauge score={risk.risk_score} severity={risk.severity_classification} />
            <Box sx={{ flex: 1 }}>
              <Stack direction="row" spacing={0.75} sx={{ mb: 0.5, flexWrap: "wrap", gap: 0.5 }}>
                <Chip size="small" variant="outlined" label={`Patient Safety ${risk.patient_safety_impact}/5`} />
                <Chip size="small" variant="outlined" label={`Recurrence ${risk.likelihood_of_recurrence}/5`} />
                <Chip size="small" variant="outlined" label={`Detectability ${risk.detectability}/5`} />
              </Stack>
              <Mono color="text.secondary" sx={{ fontSize: "0.6875rem" }}>
                {Math.round(risk.confidence * 100)}% confidence
              </Mono>
            </Box>
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {risk.reasoning}
          </Typography>
        </Box>
      )}

      {analysis.duplicate_matches.length > 0 && (
        <Box sx={{ mb: 1.75 }}>
          <SectionTitle icon={GitBranch} emoji="🔗">Duplicate Matches</SectionTitle>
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
                    <Chip
                      size="small"
                      label={`${Math.round(m.similarity_score * 100)}% match`}
                      color={isHighConfidence ? "warning" : "default"}
                      variant={isHighConfidence ? "filled" : "outlined"}
                      sx={{ fontWeight: isHighConfidence ? 700 : 500 }}
                    />
                  </Stack>
                  <Typography variant="caption" color="text.secondary">
                    {m.reasoning}
                  </Typography>
                </Box>
              );
            })}
          </Stack>
        </Box>
      )}

      {analysis.root_cause_suggestion && (
        <Box sx={{ mb: 1.75 }}>
          <SectionTitle icon={Target} emoji="🎯">Suggested Root Cause</SectionTitle>
          <Typography variant="body2" color="text.secondary">
            {analysis.root_cause_suggestion}
          </Typography>
        </Box>
      )}

      {analysis.capa_suggestions.length > 0 && (
        <Box sx={{ mb: 1.75 }}>
          <SectionTitle icon={ListChecks} emoji="✅">Suggested CAPA</SectionTitle>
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
                <Chip
                  size="small"
                  label={c.capa_type === "corrective" ? "🛠️ Corrective" : "🛡️ Preventive"}
                  color={c.capa_type === "corrective" ? "warning" : "success"}
                  variant="outlined"
                  sx={{ mb: 0.375, fontWeight: 600 }}
                />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.description}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {c.rationale}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>
      )}

      {analysis.recommended_next_actions.length > 0 && (
        <Box>
          <Divider sx={{ mb: 1.5 }} />
          <SectionTitle icon={ListChecks} emoji="👉">Recommended Next Actions</SectionTitle>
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
