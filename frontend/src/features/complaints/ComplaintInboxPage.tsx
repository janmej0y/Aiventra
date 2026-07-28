import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  MenuItem,
  Pagination,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { Download, ExternalLink, Inbox as InboxIcon, Plus, Search } from "lucide-react";
import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { complaintsApi } from "../../api/endpoints/complaints";
import { EmptyState } from "../../components/ui/EmptyState";
import { Mono } from "../../components/ui/Mono";
import { PageHeader } from "../../components/ui/PageHeader";
import { SeverityChip } from "../../components/ui/SeverityChip";
import { StatusChip } from "../../components/ui/StatusChip";
import { elevation } from "../../theme/tokens";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { applyFilters, setPage, setSearch, setSeverityFilter, setStatusFilter } from "./complaintsFilterSlice";
import {
  COMPLAINT_STATUS_LABELS,
  COMPLAINT_TYPE_LABELS,
  SEVERITY_LABELS,
  type ComplaintStatus,
  type Severity,
} from "../../types/enums";

function exportToCsv(rows: { complaint_number: string; customer_name: string | null; product_name: string | null; complaint_type: string; severity: string | null; status: string; complaint_date: string }[]) {
  const header = ["Complaint #", "Customer", "Product", "Type", "Severity", "Status", "Date"];
  const lines = rows.map((r) =>
    [r.complaint_number, r.customer_name ?? "", r.product_name ?? "", r.complaint_type, r.severity ?? "", r.status, r.complaint_date]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(",")
  );
  const csv = [header.join(","), ...lines].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `aiventra-complaints-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const VALID_STATUSES = new Set(Object.keys(COMPLAINT_STATUS_LABELS));
const VALID_SEVERITIES = new Set(Object.keys(SEVERITY_LABELS));

export default function ComplaintInboxPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const filters = useAppSelector((s) => s.complaintsFilter);
  const [searchParams, setSearchParams] = useSearchParams();
  const appliedUrlFilters = useRef(false);

  // Deep-link support: /complaints?status=under_investigation&severity=critical arrives from the
  // Dashboard's stat cards. Applied once on mount so it doesn't fight the user's own filter
  // changes afterward, and the params are stripped from the URL once consumed.
  useEffect(() => {
    if (appliedUrlFilters.current) return;
    appliedUrlFilters.current = true;

    const statusParam = searchParams.get("status");
    const severityParam = searchParams.get("severity");
    const hasStatus = statusParam && VALID_STATUSES.has(statusParam);
    const hasSeverity = severityParam && VALID_SEVERITIES.has(severityParam);

    if (hasStatus || hasSeverity) {
      dispatch(
        applyFilters({
          status: hasStatus ? (statusParam as ComplaintStatus) : undefined,
          severity: hasSeverity ? (severityParam as Severity) : undefined,
        })
      );
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["complaints", filters.page, filters.pageSize, filters.status, filters.search],
    queryFn: () =>
      complaintsApi.list({
        page: filters.page,
        page_size: filters.pageSize,
        status: filters.status === "all" ? undefined : filters.status,
        search: filters.search || undefined,
      }),
    placeholderData: (prev) => prev,
  });

  const visibleItems = data
    ? filters.severity === "all"
      ? data.items
      : data.items.filter((item) => item.severity === filters.severity)
    : [];

  return (
    <Box>
      <PageHeader
        title="Complaint Inbox"
        subtitle="All customer complaints across API and FDF manufacturing lines"
        actions={
          <>
            <Button
              variant="outlined"
              size="small"
              startIcon={<Download size={15} />}
              onClick={() => exportToCsv(visibleItems)}
              disabled={!visibleItems.length}
            >
              Export CSV
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<Plus size={15} />}
              onClick={() => navigate("/complaints/new")}
            >
              Log Complaint
            </Button>
          </>
        }
      />

      <Paper
        variant="outlined"
        sx={{
          borderRadius: 2,
          animation: "aiventra-card-in 350ms ease-out 80ms both",
          transition: "box-shadow 150ms ease-out",
          "&:hover": {
            boxShadow: (theme) => (theme.palette.mode === "dark" ? elevation.dark : elevation.light),
          },
        }}
      >
        <Box
          sx={{
            p: { xs: 1.5, sm: 2 },
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 1.5,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <TextField
            size="small"
            placeholder="Search by complaint # or description…"
            value={filters.search}
            onChange={(e) => dispatch(setSearch(e.target.value))}
            sx={{ flex: 1, maxWidth: { xs: "100%", sm: 340 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={15} />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            size="small"
            select
            value={filters.status}
            onChange={(e) => dispatch(setStatusFilter(e.target.value as ComplaintStatus | "all"))}
            sx={{ width: { xs: "100%", sm: 190 } }}
          >
            <MenuItem value="all">All Statuses</MenuItem>
            {Object.entries(COMPLAINT_STATUS_LABELS).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            size="small"
            select
            value={filters.severity}
            onChange={(e) => dispatch(setSeverityFilter(e.target.value as Severity | "all"))}
            sx={{ width: { xs: "100%", sm: 170 } }}
          >
            <MenuItem value="all">All Severities</MenuItem>
            {Object.entries(SEVERITY_LABELS).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        {isLoading ? (
          <Box sx={{ p: 2 }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} height={44} />
            ))}
          </Box>
        ) : !data || visibleItems.length === 0 ? (
          <EmptyState
            icon={InboxIcon}
            title="No complaints found"
            description={
              filters.severity !== "all"
                ? "No complaints on this page match that severity. Try a different page or clear the severity filter."
                : "Try adjusting your filters, or log a new complaint to get started."
            }
            actionLabel="Log Complaint"
            onAction={() => navigate("/complaints/new")}
          />
        ) : (
          <>
            {filters.severity !== "all" && data.total_pages > 1 && (
              <Box sx={{ px: 2, pt: 1.5 }}>
                <Typography variant="caption" color="text.secondary">
                  Severity filter applies to this page only ({visibleItems.length} of {data.items.length} shown).
                  Other pages may contain more {SEVERITY_LABELS[filters.severity].toLowerCase()} complaints.
                </Typography>
              </Box>
            )}
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table size="small" stickyHeader sx={{ minWidth: 720 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ minWidth: 120 }}>Complaint #</TableCell>
                    <TableCell sx={{ minWidth: 140 }}>Customer</TableCell>
                    <TableCell sx={{ minWidth: 140 }}>Product</TableCell>
                    <TableCell sx={{ minWidth: 130 }}>Type</TableCell>
                    <TableCell sx={{ minWidth: 100 }}>Severity</TableCell>
                    <TableCell sx={{ minWidth: 140 }}>Status</TableCell>
                    <TableCell sx={{ minWidth: 90 }}>Date</TableCell>
                    <TableCell sx={{ minWidth: 40, width: 40 }} />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibleItems.map((row) => (
                    <TableRow
                      key={row.id}
                      hover
                      onClick={() => navigate(`/complaints/${row.id}`)}
                      sx={{
                        cursor: "pointer",
                        height: 38,
                        borderLeft: "2px solid transparent",
                        transition: "background-color 100ms ease-out, border-color 100ms ease-out",
                        "&:hover": { bgcolor: "action.hover", borderLeftColor: "primary.main" },
                        "&:hover .row-quick-action": { opacity: 1 },
                      }}
                    >
                      <TableCell>
                        <span className="tw:font-mono tw:text-xs tw:font-medium tw:text-slate-700 tw:dark:text-zinc-300">
                          {row.complaint_number}
                        </span>
                      </TableCell>
                      <TableCell>{row.customer_name ?? "—"}</TableCell>
                      <TableCell>{row.product_name ?? "—"}</TableCell>
                      <TableCell>{COMPLAINT_TYPE_LABELS[row.complaint_type]}</TableCell>
                      <TableCell>
                        <SeverityChip severity={row.severity} />
                      </TableCell>
                      <TableCell>
                        <StatusChip status={row.status} />
                      </TableCell>
                      <TableCell>
                        <Mono color="text.secondary">
                          {new Date(row.complaint_date).toLocaleDateString()}
                        </Mono>
                      </TableCell>
                      <TableCell sx={{ p: 0.5 }}>
                        <Tooltip title="Open in new tab">
                          <IconButton
                            size="small"
                            className="row-quick-action"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(`/complaints/${row.id}`, "_blank", "noopener,noreferrer");
                            }}
                            sx={{ opacity: 0, transition: "opacity 100ms ease-out" }}
                          >
                            <ExternalLink size={13} />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ display: "flex", justifyContent: "flex-end", p: 2 }}>
              <Pagination
                count={data.total_pages}
                page={data.page}
                onChange={(_, p) => dispatch(setPage(p))}
                size="small"
              />
            </Box>
          </>
        )}
      </Paper>
    </Box>
  );
}
