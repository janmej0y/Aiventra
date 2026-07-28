import { Box, Paper, Typography } from "@mui/material";
import { Check, Minus } from "lucide-react";
import { useAppSelector } from "../../app/hooks";
import { PageHeader } from "../../components/ui/PageHeader";
import { elevation } from "../../theme/tokens";

const ROLES = ["Admin", "QA Manager", "Investigator", "Viewer"] as const;

// Reflects what the API actually enforces today (checked via require_roles() usage across
// app/api/v1/), not an aspirational permission design — see audit_logs.py for the one place
// role checks currently exist. Every other authenticated endpoint is open to all four roles.
const CAPABILITIES: { label: string; access: Record<(typeof ROLES)[number], boolean> }[] = [
  {
    label: "View complaints & dashboards",
    access: { Admin: true, "QA Manager": true, Investigator: true, Viewer: true },
  },
  {
    label: "Log & edit complaints",
    access: { Admin: true, "QA Manager": true, Investigator: true, Viewer: true },
  },
  {
    label: "Run AI analysis / Copilot",
    access: { Admin: true, "QA Manager": true, Investigator: true, Viewer: true },
  },
  {
    label: "Manage CAPA records",
    access: { Admin: true, "QA Manager": true, Investigator: true, Viewer: true },
  },
  {
    label: "View audit logs",
    access: { Admin: true, "QA Manager": true, Investigator: false, Viewer: false },
  },
];

export default function AdminPage() {
  const currentUser = useAppSelector((s) => s.auth.user);

  return (
    <Box>
      <PageHeader title="Administration" subtitle="System-wide RBAC permissions as enforced by the API" />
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
          Signed in as <b>{currentUser?.full_name}</b> ({currentUser?.role.replace(/_/g, " ")}). This matrix
          reflects capability checks actually enforced in the API today — most endpoints are open to any
          authenticated role; only audit log access is currently role-restricted.
        </Typography>

        <div className="tw:overflow-x-auto">
          <table className="tw:w-full tw:border-collapse tw:text-sm">
            <thead>
              <tr>
                <th className="tw:border-b tw:border-slate-200 tw:px-3 tw:py-2 tw:text-left tw:text-xs tw:font-semibold tw:uppercase tw:tracking-wider tw:text-slate-500 tw:dark:border-zinc-800 tw:dark:text-zinc-500">
                  Capability
                </th>
                {ROLES.map((role) => (
                  <th
                    key={role}
                    className="tw:border-b tw:border-slate-200 tw:px-3 tw:py-2 tw:text-center tw:text-xs tw:font-semibold tw:uppercase tw:tracking-wider tw:text-slate-500 tw:dark:border-zinc-800 tw:dark:text-zinc-500"
                  >
                    {role}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CAPABILITIES.map((row) => (
                <tr key={row.label} className="tw:border-b tw:border-slate-100 tw:last:border-0 tw:dark:border-zinc-900">
                  <td className="tw:px-3 tw:py-2 tw:text-slate-700 tw:dark:text-zinc-300">{row.label}</td>
                  {ROLES.map((role) => (
                    <td key={role} className="tw:px-3 tw:py-2 tw:text-center">
                      {row.access[role] ? (
                        <Check size={15} className="tw:inline-block tw:text-emerald-600 tw:dark:text-emerald-400" />
                      ) : (
                        <Minus size={15} className="tw:inline-block tw:text-slate-300 tw:dark:text-zinc-700" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Paper>
    </Box>
  );
}
