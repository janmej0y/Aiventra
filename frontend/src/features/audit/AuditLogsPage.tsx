import {
  Box,
  Pagination,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { ScrollText } from "lucide-react";
import { useState } from "react";
import { auditLogsApi } from "../../api/endpoints/auditLogs";
import { EmptyState } from "../../components/ui/EmptyState";
import { PageHeader } from "../../components/ui/PageHeader";
import { PageLoader } from "../../components/ui/PageLoader";
import { elevation } from "../../theme/tokens";

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ["audit-logs", page],
    queryFn: () => auditLogsApi.list(page),
  });

  return (
    <Box>
      <PageHeader
        title="Audit Logs"
        subtitle="System-wide, immutable trail of every mutation for GMP data integrity (ALCOA+) compliance"
      />

      {isLoading ? (
        <PageLoader />
      ) : !data || data.items.length === 0 ? (
        <EmptyState icon={ScrollText} title="No audit events yet" description="Actions across the system will appear here as they occur." />
      ) : (
        <Paper
          variant="outlined"
          sx={{
            borderRadius: 2,
            animation: "aiventra-card-in 350ms ease-out 80ms both",
            transition: "box-shadow 150ms ease-out",
            "&:hover": { boxShadow: (theme) => (theme.palette.mode === "dark" ? elevation.dark : elevation.light) },
          }}
        >
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table size="small" sx={{ minWidth: 560 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ minWidth: 160 }}>Action</TableCell>
                  <TableCell sx={{ minWidth: 120 }}>Entity Type</TableCell>
                  <TableCell sx={{ minWidth: 100 }}>Entity ID</TableCell>
                  <TableCell sx={{ minWidth: 160 }}>Timestamp</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.items.map((log) => (
                  <TableRow key={log.id} hover>
                    <TableCell>{log.action}</TableCell>
                    <TableCell>{log.entity_type}</TableCell>
                    <TableCell sx={{ fontFamily: "monospace", fontSize: "0.75rem" }}>
                      {log.entity_id?.slice(0, 8) ?? "—"}
                    </TableCell>
                    <TableCell>{new Date(log.created_at).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Box sx={{ display: "flex", justifyContent: "flex-end", p: 2 }}>
            <Pagination count={data.total_pages} page={data.page} onChange={(_, p) => setPage(p)} size="small" />
          </Box>
        </Paper>
      )}
    </Box>
  );
}
