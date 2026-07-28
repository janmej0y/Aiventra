import { Box, Typography } from "@mui/material";
import { Sparkles } from "lucide-react";

/** Small inline confidence tag shown above/beside a field once the AI has auto-filled it. */
export function AIFieldTag({ confidence }: { confidence: number }) {
  const pct = Math.round(confidence * 100);
  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.375,
        px: 0.625,
        py: 0.125,
        borderRadius: 4,
        bgcolor: "rgba(37,99,235,0.08)",
        border: "1px solid rgba(37,99,235,0.25)",
      }}
    >
      <Sparkles size={9} color="#2563eb" />
      <Typography
        sx={{
          fontSize: "0.625rem",
          fontWeight: 600,
          color: "#2563eb",
          fontFamily: "'JetBrains Mono', monospace",
        }}
      >
        {pct}% · Auto-filled
      </Typography>
    </Box>
  );
}
