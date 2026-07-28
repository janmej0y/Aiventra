import { Box, Button, Typography } from "@mui/material";
import type { LucideIcon } from "lucide-react";

const TONE_COLOR = {
  neutral: { fg: "text.primary", bg: "action.hover" },
  blue: { fg: "#2563eb", bg: "rgba(37,99,235,0.1)" },
  emerald: { fg: "#059669", bg: "rgba(5,150,105,0.1)" },
  amber: { fg: "#d97706", bg: "rgba(217,119,6,0.1)" },
} as const;

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  actionDisabled,
  tone = "neutral",
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
  tone?: keyof typeof TONE_COLOR;
}) {
  const color = TONE_COLOR[tone];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        py: 8,
        px: 3,
        border: "1px dashed",
        borderColor: "divider",
        borderRadius: 2,
      }}
    >
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: "50%",
          bgcolor: color.bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mb: 2,
          boxShadow: tone === "neutral" ? "none" : `0 0 0 6px ${color.bg}`,
          animation: "aiventra-card-in 300ms ease-out",
        }}
      >
        <Icon size={21} strokeWidth={1.75} color={tone === "neutral" ? undefined : color.fg} />
      </Box>
      <Typography variant="h5" sx={{ mb: 0.5 }}>
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360, mb: actionLabel ? 2 : 0 }}>
          {description}
        </Typography>
      )}
      {actionLabel && onAction && (
        <Button variant="contained" size="small" onClick={onAction} disabled={actionDisabled} sx={{ mt: 1 }}>
          {actionLabel}
        </Button>
      )}
    </Box>
  );
}
