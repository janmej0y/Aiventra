import { Box, Paper, Typography, type SxProps, type Theme } from "@mui/material";
import type { ReactNode } from "react";
import { elevation } from "../../theme/tokens";

/** Elevated, hover-lifting card shell shared by every dashboard/analytics chart panel. */
export function ChartCard({
  title,
  height = 320,
  delay = 0,
  children,
  sx,
}: {
  title: string;
  height?: number;
  delay?: number;
  children: ReactNode;
  sx?: SxProps<Theme>;
}) {
  return (
    <Paper
      variant="outlined"
      sx={[
        {
          p: { xs: 1.5, sm: 2.5 },
          borderRadius: 2,
          height,
          animation: `aiventra-card-in 350ms ease-out ${delay}ms both`,
          transition: "box-shadow 150ms ease-out, transform 150ms ease-out",
          "&:hover": {
            boxShadow: (theme) => (theme.palette.mode === "dark" ? elevation.dark : elevation.light),
            transform: "translateY(-1px)",
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Typography variant="h5" sx={{ mb: 2 }}>
        {title}
      </Typography>
      <Box sx={{ height: "calc(100% - 32px)" }}>{children}</Box>
    </Paper>
  );
}
