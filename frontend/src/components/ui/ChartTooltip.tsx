import { Box, Paper, Stack, Typography } from "@mui/material";
import { monoFontFamily } from "../../theme/tokens";

interface TooltipEntry {
  color?: string;
  name?: string;
  value?: number | string;
}

interface Props {
  active?: boolean;
  label?: string | number;
  payload?: TooltipEntry[];
  labelFormatter?: (label: string | number) => string;
  valueFormatter?: (value: number | string, name?: string) => string;
}

/** Custom Recharts tooltip matching the app's card styling — sharp radius, mono numbers,
 * color swatch per series — so charts don't leak Recharts' default unstyled tooltip look. */
export function ChartTooltip({ active, label, payload, labelFormatter, valueFormatter }: Props) {
  if (!active || !payload || payload.length === 0) return null;

  const displayLabel = label != null ? (labelFormatter ? labelFormatter(label) : String(label)) : null;

  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 1,
        px: 1.25,
        py: 1,
        boxShadow: (theme) =>
          theme.palette.mode === "dark"
            ? "0 2px 8px rgba(0,0,0,0.5)"
            : "0 2px 8px rgba(15,23,42,0.08)",
        minWidth: 120,
      }}
    >
      {displayLabel && (
        <Typography
          variant="caption"
          sx={{ display: "block", fontWeight: 600, mb: 0.5, fontSize: "0.6875rem" }}
        >
          {displayLabel}
        </Typography>
      )}
      <Stack spacing={0.375}>
        {payload.map((entry, i) => (
          <Stack key={i} direction="row" alignItems="center" spacing={0.75}>
            {entry.color && (
              <Box
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  bgcolor: entry.color,
                  flexShrink: 0,
                }}
              />
            )}
            {entry.name && (
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.6875rem" }}>
                {entry.name}
              </Typography>
            )}
            <Typography
              variant="caption"
              sx={{
                fontFamily: monoFontFamily,
                fontWeight: 600,
                fontSize: "0.6875rem",
                ml: "auto",
              }}
            >
              {entry.value != null
                ? valueFormatter
                  ? valueFormatter(entry.value, entry.name)
                  : entry.value
                : "—"}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}
