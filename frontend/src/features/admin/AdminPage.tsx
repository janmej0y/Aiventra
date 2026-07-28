import { Box, Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import { useAppSelector } from "../../app/hooks";
import { PageHeader } from "../../components/ui/PageHeader";
import { elevation } from "../../theme/tokens";

const ROLE_COLOR: Record<string, "default" | "primary" | "success" | "warning"> = {
  admin: "primary",
  qa_manager: "success",
  investigator: "warning",
  viewer: "default",
};

export default function AdminPage() {
  const currentUser = useAppSelector((s) => s.auth.user);

  return (
    <Box>
      <PageHeader
        title="Administration"
        subtitle="Manage users, roles, and system-wide RBAC permissions"
      />
      <Paper
        variant="outlined"
        sx={{
          borderRadius: 2,
          p: { xs: 1.5, sm: 2 },
          animation: "aiventra-card-in 350ms ease-out 80ms both",
          transition: "box-shadow 150ms ease-out",
          "&:hover": { boxShadow: (theme) => (theme.palette.mode === "dark" ? elevation.dark : elevation.light) },
        }}
      >
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Signed in as <b>{currentUser?.full_name}</b> ({currentUser?.role.replace(/_/g, " ")}). Full user
          CRUD is available via the <code>/api/v1/auth/register</code> endpoint; this view surfaces the
          RBAC roles enforced across the API.
        </Typography>
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table size="small" sx={{ minWidth: 480 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ minWidth: 140 }}>Role</TableCell>
                <TableCell sx={{ minWidth: 280 }}>Permissions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell><Chip size="small" label="Admin" color={ROLE_COLOR.admin} /></TableCell>
                <TableCell>Full system access, including audit logs and user administration.</TableCell>
              </TableRow>
              <TableRow>
                <TableCell><Chip size="small" label="QA Manager" color={ROLE_COLOR.qa_manager} /></TableCell>
                <TableCell>Triage, assign, and close complaints; view audit logs; manage CAPA.</TableCell>
              </TableRow>
              <TableRow>
                <TableCell><Chip size="small" label="Investigator" color={ROLE_COLOR.investigator} /></TableCell>
                <TableCell>Investigate assigned complaints, run AI analysis, add CAPA and comments.</TableCell>
              </TableRow>
              <TableRow>
                <TableCell><Chip size="small" label="Viewer" color={ROLE_COLOR.viewer} /></TableCell>
                <TableCell>Read-only access to complaints and dashboards.</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
