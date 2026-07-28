import { Box, Typography } from "@mui/material";
import { monoFontFamily } from "../../theme/tokens";
import type { Severity } from "../../types/enums";

const SEVERITY_COLOR: Record<Severity, string> = {
  critical: "#dc2626",
  major: "#d97706",
  minor: "#2563eb",
};

const SIZE = 96;
const STROKE = 9;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = Math.PI * RADIUS; // half circle (180deg arc)

/** Semicircle risk-score gauge, 0-125 scale (patient safety x recurrence x detectability). */
export function RiskGauge({ score, severity }: { score: number; severity: Severity }) {
  const pct = Math.max(0, Math.min(1, score / 125));
  const dashOffset = CIRCUMFERENCE * (1 - pct);
  const color = SEVERITY_COLOR[severity];

  return (
    <Box sx={{ position: "relative", width: SIZE, height: SIZE / 2 + 8, flexShrink: 0 }}>
      <svg width={SIZE} height={SIZE / 2 + STROKE} viewBox={`0 0 ${SIZE} ${SIZE / 2 + STROKE}`}>
        <path
          d={`M ${STROKE / 2} ${SIZE / 2} A ${RADIUS} ${RADIUS} 0 0 1 ${SIZE - STROKE / 2} ${SIZE / 2}`}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.12}
          strokeWidth={STROKE}
          strokeLinecap="round"
        />
        <path
          d={`M ${STROKE / 2} ${SIZE / 2} A ${RADIUS} ${RADIUS} 0 0 1 ${SIZE - STROKE / 2} ${SIZE / 2}`}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 400ms cubic-bezier(0.2, 0, 0, 1)" }}
        />
      </svg>
      <Box
        sx={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          textAlign: "center",
        }}
      >
        <Typography sx={{ fontFamily: monoFontFamily, fontSize: "1.375rem", fontWeight: 700, lineHeight: 1, color }}>
          {score}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.5625rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          / 125
        </Typography>
      </Box>
    </Box>
  );
}
