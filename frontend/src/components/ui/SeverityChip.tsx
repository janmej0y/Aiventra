import { Box, Typography, useTheme } from "@mui/material";
import { SEVERITY_LABELS, type Severity } from "../../types/enums";

// Light-mode uses 700-weight text on a near-white tint; dark-mode swaps to 400-weight text
// (brighter, lower-saturation-perceived) on a slightly stronger tint — otherwise 700-weight
// reds/ambers/blues sit under 2:1 contrast against a near-black background and read as muddy.
const CONFIG = {
  light: {
    critical: { bg: "rgba(220,38,38,0.06)", fg: "#b91c1c", border: "rgba(220,38,38,0.3)" },
    major: { bg: "rgba(217,119,6,0.07)", fg: "#b45309", border: "rgba(217,119,6,0.3)" },
    minor: { bg: "rgba(37,99,235,0.06)", fg: "#1d4ed8", border: "rgba(37,99,235,0.25)" },
  },
  dark: {
    critical: { bg: "rgba(248,113,113,0.12)", fg: "#f87171", border: "rgba(248,113,113,0.35)" },
    major: { bg: "rgba(251,191,36,0.12)", fg: "#fbbf24", border: "rgba(251,191,36,0.35)" },
    minor: { bg: "rgba(96,165,250,0.12)", fg: "#60a5fa", border: "rgba(96,165,250,0.3)" },
  },
} satisfies Record<"light" | "dark", Record<Severity, { bg: string; fg: string; border: string }>>;

/** High-contrast, low-saturation risk tag — border-defined, never a soft filled pastel pill. */
export function SeverityChip({ severity }: { severity: Severity | null | undefined }) {
  const theme = useTheme();
  const mode = theme.palette.mode;

  if (!severity) {
    return (
      <Box
        sx={{
          display: "inline-flex",
          alignItems: "center",
          px: 0.875,
          py: 0.25,
          borderRadius: 1,
          border: "1px dashed",
          borderColor: "divider",
        }}
      >
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500, fontSize: "0.6875rem" }}>
          Unclassified
        </Typography>
      </Box>
    );
  }

  const c = CONFIG[mode][severity];
  const isCritical = severity === "critical";
  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.5,
        px: 0.875,
        py: 0.25,
        borderRadius: 1,
        bgcolor: c.bg,
        border: isCritical ? "1.5px solid" : "1px solid",
        borderColor: c.border,
      }}
    >
      {isCritical ? (
        <Box component="span" sx={{ fontSize: "0.6875rem", lineHeight: 1 }} aria-hidden>
          🚨
        </Box>
      ) : (
        <Box
          sx={{
            width: 5,
            height: 5,
            borderRadius: "50%",
            bgcolor: c.fg,
            flexShrink: 0,
          }}
        />
      )}
      <Typography variant="caption" sx={{ color: c.fg, fontWeight: isCritical ? 800 : 600, fontSize: "0.6875rem" }}>
        {SEVERITY_LABELS[severity]}
      </Typography>
    </Box>
  );
}
