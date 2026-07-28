import { Box, Divider, Paper, Stack, Switch, Typography } from "@mui/material";
import { useColorMode } from "../../theme/ThemeContext";
import { PageHeader } from "../../components/ui/PageHeader";
import { elevation } from "../../theme/tokens";

export default function SettingsPage() {
  const { mode, toggleMode } = useColorMode();

  return (
    <Box>
      <PageHeader title="Settings" subtitle="Application preferences" />
      <Paper
        variant="outlined"
        sx={{
          borderRadius: 2,
          p: 2.5,
          maxWidth: 520,
          animation: "aiventra-card-in 350ms ease-out 80ms both",
          transition: "box-shadow 150ms ease-out",
          "&:hover": { boxShadow: (theme) => (theme.palette.mode === "dark" ? elevation.dark : elevation.light) },
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="body2" fontWeight={600}>Dark Mode</Typography>
            <Typography variant="caption" color="text.secondary">
              Switch between light and dark color themes
            </Typography>
          </Box>
          <Switch checked={mode === "dark"} onChange={toggleMode} />
        </Stack>
        <Divider sx={{ my: 2 }} />
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="body2" fontWeight={600}>Command Palette</Typography>
            <Typography variant="caption" color="text.secondary">
              Press Ctrl+K (or ⌘K on Mac) anywhere to open quick navigation
            </Typography>
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
}
