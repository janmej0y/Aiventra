import { Box, Typography, useTheme } from "@mui/material";
import { COMPLAINT_STATUS_LABELS, type ComplaintStatus } from "../../types/enums";

// 600-weight hex values read fine on a white/slate-50 background but wash out against the
// near-black dark background — dark mode gets the brighter 400/500-weight equivalents instead.
const COLOR_MAP = {
  light: {
    draft: "#94a3b8",
    pending_triage: "#d97706",
    pending_information: "#d97706",
    under_investigation: "#2563eb",
    pending_capa: "#2563eb",
    closed: "#059669",
    reopened: "#dc2626",
  },
  dark: {
    draft: "#94a3b8",
    pending_triage: "#fbbf24",
    pending_information: "#fbbf24",
    under_investigation: "#60a5fa",
    pending_capa: "#60a5fa",
    closed: "#34d399",
    reopened: "#f87171",
  },
} satisfies Record<"light" | "dark", Record<ComplaintStatus, string>>;

/** Minimal status indicator: a small dot + label, matching dense enterprise table rows. */
export function StatusChip({ status }: { status: ComplaintStatus }) {
  const theme = useTheme();
  const color = COLOR_MAP[theme.palette.mode][status];
  return (
    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
      <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: color, flexShrink: 0 }} />
      <Typography variant="body2" sx={{ fontWeight: 500, fontSize: "0.75rem" }}>
        {COMPLAINT_STATUS_LABELS[status]}
      </Typography>
    </Box>
  );
}
