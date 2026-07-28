import { createTheme, type ThemeOptions } from "@mui/material/styles";
import { fontFamily, monoFontFamily, palette } from "./tokens";

const shared: ThemeOptions = {
  typography: {
    fontFamily,
    h1: { fontSize: "1.625rem", fontWeight: 600, letterSpacing: "-0.02em" },
    h2: { fontSize: "1.375rem", fontWeight: 600, letterSpacing: "-0.02em" },
    h3: { fontSize: "1.125rem", fontWeight: 600, letterSpacing: "-0.01em" },
    h4: { fontSize: "1rem", fontWeight: 600 },
    h5: { fontSize: "0.875rem", fontWeight: 600 },
    h6: {
      fontSize: "0.6875rem",
      fontWeight: 600,
      textTransform: "uppercase",
      letterSpacing: "0.06em",
    },
    body1: { fontSize: "0.8125rem" },
    body2: { fontSize: "0.8125rem" },
    caption: { fontSize: "0.75rem" },
    button: { textTransform: "none", fontWeight: 500, fontSize: "0.8125rem" },
  },
  shape: { borderRadius: 6 },
  spacing: 8,
  transitions: {
    duration: { shortest: 100, shorter: 120, short: 150, standard: 150 },
    easing: {
      easeInOut: "cubic-bezier(0.2, 0, 0, 1)",
      easeOut: "cubic-bezier(0.2, 0, 0, 1)",
      easeIn: "cubic-bezier(0.4, 0, 1, 1)",
      sharp: "cubic-bezier(0.4, 0, 0.6, 1)",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          boxShadow: "none",
          fontWeight: 500,
          transition: "background-color 100ms ease-out, border-color 100ms ease-out, color 100ms ease-out",
        },
        contained: { boxShadow: "none", "&:hover": { boxShadow: "none" } },
        sizeMedium: { padding: "5px 12px" },
        sizeSmall: { padding: "3px 10px", fontSize: "0.75rem" },
      },
      defaultProps: { disableElevation: true },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: "none" } },
    },
    MuiCard: {
      styleOverrides: {
        root: { border: "1px solid var(--border-color)", boxShadow: "none", borderRadius: 8 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 4, fontWeight: 500, fontSize: "0.6875rem" },
        sizeSmall: { height: 20 },
      },
    },
    MuiTable: {
      styleOverrides: {
        root: { fontVariantNumeric: "tabular-nums" },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: "background-color 100ms ease-out",
          "&:last-child td": { borderBottom: 0 },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: "var(--border-color)", padding: "7px 12px", fontSize: "0.8125rem" },
        head: {
          fontWeight: 600,
          fontSize: "0.6875rem",
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          color: "var(--mui-palette-text-secondary)",
          padding: "8px 12px",
        },
        sizeSmall: { padding: "6px 12px" },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { fontSize: "0.6875rem", borderRadius: 4 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontSize: "0.8125rem",
          transition: "border-color 100ms ease-out, box-shadow 100ms ease-out",
        },
        input: { padding: "8px 12px" },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: { fontSize: "0.8125rem" },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        input: {
          "&::placeholder": { opacity: 0.65 },
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: { fontSize: "0.8125rem", minHeight: 32 },
      },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 8 } },
    },
    MuiTab: {
      styleOverrides: {
        root: { fontSize: "0.8125rem", textTransform: "none", minHeight: 40, fontWeight: 500 },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 3 },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: { transition: "background-color 100ms ease-out" },
      },
    },
  },
};

export const lightTheme = createTheme({
  ...shared,
  palette: {
    mode: "light",
    primary: { main: palette.blue[600], light: palette.blue[400], dark: palette.blue[700] },
    success: { main: palette.emerald[600] },
    warning: { main: palette.amber[600] },
    error: { main: palette.red[600] },
    background: { default: palette.slate[50], paper: "#ffffff" },
    // slate-500 sits at ~4.2:1 against white — just under WCAG AA (4.5:1) for normal text.
    // slate-600 clears it comfortably while still reading as clearly secondary next to slate-900.
    text: { primary: palette.slate[900], secondary: palette.slate[600] },
    divider: palette.slate[200],
  },
});

export const darkTheme = createTheme({
  ...shared,
  palette: {
    mode: "dark",
    primary: { main: palette.blue[500], light: palette.blue[400], dark: palette.blue[700] },
    success: { main: palette.emerald[500] },
    warning: { main: palette.amber[500] },
    error: { main: palette.red[500] },
    background: { default: "#09090b", paper: "#111113" },
    text: { primary: palette.slate[100], secondary: palette.slate[400] },
    divider: "#27272a",
  },
});

export const mono = monoFontFamily;
