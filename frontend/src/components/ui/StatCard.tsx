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
  trend,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "default" | "critical" | "success" | "warning";
  /** Entrance-animation delay in ms, for staggering a row of cards. */
  delay?: number;
  /** When set, the whole card becomes a keyboard-accessible button (e.g. drill into a filtered list). */
  onClick?: () => void;
  /** Period-over-period delta, e.g. +12 for "+12% vs last period". Omit until real trend data
   * exists server-side — never fabricate this number. */
  trend?: number;
}) {
  const toneColor = {
    default: { fg: "#2563eb", bg: "rgba(37,99,235,0.1)" },
    critical: { fg: "#dc2626", bg: "rgba(220,38,38,0.1)" },
    success: { fg: "#059669", bg: "rgba(5,150,105,0.1)" },
    warning: { fg: "#d97706", bg: "rgba(217,119,6,0.1)" },
  }[tone];

  return (
    <Paper
      {...(onClick
        ? { component: "button", type: "button", onClick, tabIndex: 0 }
        : {})}
      sx={{
        p: 1.75,
        borderRadius: "6px",
        border: "1px solid",
        borderColor: (theme) => (theme.palette.mode === "dark" ? "#27272a" : "#e2e8f0"),
        bgcolor: (theme) => (theme.palette.mode === "dark" ? "#18181b" : "#ffffff"),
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
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.75 }}>
          <StatValue value={value} />
          {trend != null && (
            <span
              className={`tw:font-mono tw:text-xs tw:font-medium ${
                trend > 0
                  ? "tw:text-emerald-600 tw:dark:text-emerald-400"
                  : trend < 0
                    ? "tw:text-red-600 tw:dark:text-red-400"
                    : "tw:text-slate-500 tw:dark:text-zinc-400"
              }`}
            >
              {trend > 0 ? "+" : ""}
              {trend}%
            </span>
          )}
        </Box>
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
