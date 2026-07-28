import { Box, Paper, Typography } from "@mui/material";
import type { LucideIcon } from "lucide-react";
import { useCountUp } from "../../hooks/useCountUp";
import { elevation } from "../../theme/tokens";
import { Mono } from "./Mono";

function StatValue({ value }: { value: string | number }) {
  const animated = useCountUp(typeof value === "number" ? value : 0);
  return (
    <Mono sx={{ fontSize: "1.5rem", fontWeight: 700, lineHeight: 1.1 }}>
      {typeof value === "number" ? animated : value}
    </Mono>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "default",
  delay = 0,
  onClick,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "default" | "critical" | "success" | "warning";
  /** Entrance-animation delay in ms, for staggering a row of cards. */
  delay?: number;
  /** When set, the whole card becomes a keyboard-accessible button (e.g. drill into a filtered list). */
  onClick?: () => void;
}) {
  const toneColor = {
    default: { fg: "#2563eb", bg: "rgba(37,99,235,0.1)" },
    critical: { fg: "#dc2626", bg: "rgba(220,38,38,0.1)" },
    success: { fg: "#059669", bg: "rgba(5,150,105,0.1)" },
    warning: { fg: "#d97706", bg: "rgba(217,119,6,0.1)" },
  }[tone];

  return (
    <Paper
      variant="outlined"
      {...(onClick
        ? { component: "button", type: "button", onClick, tabIndex: 0 }
        : {})}
      sx={{
        p: 1.75,
        borderRadius: 1.5,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        width: "100%",
        textAlign: "left",
        font: "inherit",
        color: "inherit",
        cursor: onClick ? "pointer" : "default",
        animation: `aiventra-card-in 350ms ease-out ${delay}ms both`,
        transition: "box-shadow 150ms ease-out, transform 150ms ease-out, border-color 150ms ease-out",
        "&:hover": {
          boxShadow: (theme) => (theme.palette.mode === "dark" ? elevation.dark : elevation.light),
          transform: "translateY(-1px)",
          borderColor: toneColor.fg,
        },
        "&:focus-visible": {
          outline: "2px solid",
          outlineColor: toneColor.fg,
          outlineOffset: 2,
        },
      }}
    >
      <Box>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.03em", mb: 0.5 }}
        >
          {label}
        </Typography>
        <StatValue value={value} />
      </Box>
      <Box
        sx={{
          width: 30,
          height: 30,
          borderRadius: 1,
          bgcolor: toneColor.bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon size={15} color={toneColor.fg} strokeWidth={2} />
      </Box>
    </Paper>
  );
}
