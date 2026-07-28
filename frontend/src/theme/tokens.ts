// Design tokens — Aiventra design system.
// Inspired by Linear / GitHub / Fluent / Fiori: minimal, neutral, purposeful color.

export const palette = {
  slate: {
    50: "#f8fafc",
    100: "#f1f5f9",
    200: "#e2e8f0",
    300: "#cbd5e1",
    400: "#94a3b8",
    500: "#64748b",
    600: "#475569",
    700: "#334155",
    800: "#1e293b",
    900: "#0f172a",
    950: "#020617",
  },
  blue: {
    50: "#eff6ff",
    100: "#dbeafe",
    400: "#60a5fa",
    500: "#3b82f6",
    600: "#2563eb",
    700: "#1d4ed8",
  },
  emerald: {
    50: "#ecfdf5",
    100: "#d1fae5",
    400: "#34d399",
    500: "#10b981",
    600: "#059669",
    700: "#047857",
  },
  amber: {
    50: "#fffbeb",
    100: "#fef3c7",
    400: "#fbbf24",
    500: "#f59e0b",
    600: "#d97706",
    700: "#b45309",
  },
  red: {
    50: "#fef2f2",
    100: "#fee2e2",
    400: "#f87171",
    500: "#ef4444",
    600: "#dc2626",
    700: "#b91c1c",
  },
} as const;

// 8-point grid spacing scale (in px, MUI theme.spacing() multiplies by 8 already —
// this is documentation of intent, used for one-off custom components).
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// Crisp, enterprise radii — never exceeds 8px. No oversized rounded-card look.
export const radii = {
  sm: 4,
  md: 6,
  lg: 8,
} as const;

// All interactive transitions stay fast (100-150ms) — enterprise workflows, not marketing sites.
export const motion = {
  fast: "100ms",
  base: "150ms",
  easing: "cubic-bezier(0.2, 0, 0, 1)",
} as const;

// A single hairline elevation tier for the app's two flagship surfaces (AI Copilot, AI chat) so
// they read as "raised" above ordinary bordered cards — not a glow, just a 1-2px soft shadow.
export const elevation = {
  light: "0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 1px rgba(15, 23, 42, 0.03)",
  dark: "0 1px 2px rgba(0, 0, 0, 0.4), 0 1px 1px rgba(0, 0, 0, 0.3)",
} as const;

export const fontFamily = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
export const monoFontFamily = "'JetBrains Mono', 'Fira Code', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace";

export const severityColor = {
  critical: palette.red[600],
  major: palette.amber[600],
  minor: palette.blue[500],
} as const;

export const statusColor = {
  draft: palette.slate[400],
  pending_triage: palette.amber[500],
  pending_information: palette.amber[600],
  under_investigation: palette.blue[500],
  pending_capa: palette.blue[600],
  closed: palette.emerald[600],
  reopened: palette.red[500],
} as const;
