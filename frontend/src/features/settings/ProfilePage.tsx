import { Avatar, Box, Chip, Paper, Stack, Typography } from "@mui/material";
import { useAppSelector } from "../../app/hooks";
import { PageHeader } from "../../components/ui/PageHeader";
import { elevation } from "../../theme/tokens";

export default function ProfilePage() {
  const user = useAppSelector((s) => s.auth.user);
  const initials = user?.full_name
    ? user.full_name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  return (
    <Box>
      <PageHeader title="Profile" subtitle="Your account details" />
      <Paper
        variant="outlined"
        sx={{
          borderRadius: 2,
          p: 3,
          maxWidth: 480,
          animation: "aiventra-card-in 350ms ease-out 80ms both",
          transition: "box-shadow 150ms ease-out, transform 150ms ease-out",
          "&:hover": {
            boxShadow: (theme) => (theme.palette.mode === "dark" ? elevation.dark : elevation.light),
            transform: "translateY(-1px)",
          },
        }}
      >
        <Stack direction="row" alignItems="center" spacing={2}>
          <Avatar
            sx={{
              width: 56,
              height: 56,
              bgcolor: "primary.main",
              fontSize: "1.25rem",
              fontWeight: 700,
              boxShadow: "0 0 0 4px rgba(37,99,235,0.1)",
            }}
          >
            {initials}
          </Avatar>
          <Box>
            <Typography variant="h4">{user?.full_name}</Typography>
            <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
            <Chip size="small" label={user?.role.replace(/_/g, " ")} sx={{ mt: 0.75 }} />
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
}
