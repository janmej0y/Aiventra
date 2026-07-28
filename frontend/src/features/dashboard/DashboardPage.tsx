import { Box, Grid, Skeleton, Stack, Typography, useMediaQuery, useTheme } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { AlertOctagon, CheckCircle2, Clock, Inbox } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { dashboardApi } from "../../api/endpoints/dashboard";
import { ChartCard } from "../../components/ui/ChartCard";
import { ChartTooltip } from "../../components/ui/ChartTooltip";
import { Mono } from "../../components/ui/Mono";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatCard } from "../../components/ui/StatCard";
import { COMPLAINT_TYPE_LABELS, SEVERITY_LABELS } from "../../types/enums";

const SEVERITY_COLORS: Record<string, string> = {
  critical: "#dc2626",
  major: "#d97706",
  minor: "#3b82f6",
  unclassified: "#94a3b8",
};

function riskLabel(key: string): string {
  return SEVERITY_LABELS[key as keyof typeof SEVERITY_LABELS] ?? "Unclassified";
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: dashboardApi.overview,
  });
  const theme = useTheme();
  const isNarrow = useMediaQuery(theme.breakpoints.down("sm"));

  function goToInbox(params?: Record<string, string>) {
    const query = params ? `?${new URLSearchParams(params).toString()}` : "";
    navigate(`/complaints${query}`);
  }

  return (
    <Box>
      <PageHeader
        title="Executive Dashboard"
        subtitle="Real-time overview of complaint intake, risk, and investigation status"
      />

      {isLoading || !data ? (
        <DashboardSkeleton />
      ) : (
        <Stack spacing={3}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <StatCard
                label="Open Complaints"
                value={data.metrics.open_complaints}
                icon={Inbox}
                delay={0}
                onClick={() => goToInbox()}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <StatCard
                label="Critical Complaints"
                value={data.metrics.critical_complaints}
                icon={AlertOctagon}
                tone="critical"
                delay={50}
                onClick={() => goToInbox({ severity: "critical" })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <StatCard
                label="Pending Investigations"
                value={data.metrics.pending_investigations}
                icon={Clock}
                tone="warning"
                delay={100}
                onClick={() => goToInbox({ status: "under_investigation" })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <StatCard
                label="Closed Complaints"
                value={data.metrics.closed_complaints}
                icon={CheckCircle2}
                tone="success"
                delay={150}
                onClick={() => goToInbox({ status: "closed" })}
              />
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 8 }}>
              <ChartCard title="Monthly Complaint Trend" delay={100}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.monthly_trend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                    <XAxis dataKey="period" fontSize={12} />
                    <YAxis fontSize={12} allowDecimals={false} />
                    <Tooltip content={<ChartTooltip valueFormatter={(v) => `${v} complaints`} />} />
                    <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={1.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <ChartCard title="Risk Distribution" delay={150}>
                <Stack direction="row" alignItems="center" sx={{ height: "100%", gap: 1 }}>
                  <Box sx={{ position: "relative", flex: "0 0 55%", height: "100%" }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.risk_distribution}
                          dataKey="count"
                          nameKey="label"
                          innerRadius={45}
                          outerRadius={75}
                          paddingAngle={2}
                          cursor="pointer"
                          onClick={(_, index) => {
                            const entry = data.risk_distribution[index];
                            goToInbox(entry.label === "unclassified" ? undefined : { severity: entry.label });
                          }}
                        >
                          {data.risk_distribution.map((entry) => (
                            <Cell
                              key={entry.label}
                              fill={SEVERITY_COLORS[entry.label] ?? "#94a3b8"}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          content={
                            <ChartTooltip
                              labelFormatter={(l) => riskLabel(String(l))}
                              valueFormatter={(v) => `${v} complaints`}
                            />
                          }
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <Box
                      sx={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        pointerEvents: "none",
                      }}
                    >
                      <Mono sx={{ fontSize: "1.375rem", fontWeight: 700, lineHeight: 1.1 }}>
                        {data.risk_distribution.reduce((sum, e) => sum + e.count, 0)}
                      </Mono>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.625rem" }}>
                        total
                      </Typography>
                    </Box>
                  </Box>

                  <Stack spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
                    {data.risk_distribution.map((entry) => (
                      <Stack
                        key={entry.label}
                        direction="row"
                        alignItems="center"
                        spacing={0.75}
                        onClick={() =>
                          goToInbox(entry.label === "unclassified" ? undefined : { severity: entry.label })
                        }
                        sx={{
                          cursor: "pointer",
                          borderRadius: 1,
                          px: 0.5,
                          py: 0.25,
                          transition: "background-color 100ms ease-out",
                          "&:hover": { bgcolor: "action.hover" },
                        }}
                      >
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            bgcolor: SEVERITY_COLORS[entry.label] ?? "#94a3b8",
                            flexShrink: 0,
                          }}
                        />
                        <Typography variant="body2" sx={{ fontSize: "0.75rem", flex: 1, minWidth: 0 }} noWrap>
                          {riskLabel(entry.label)}
                        </Typography>
                        <Mono sx={{ fontSize: "0.75rem", fontWeight: 600, flexShrink: 0 }}>
                          {entry.count}
                        </Mono>
                      </Stack>
                    ))}
                  </Stack>
                </Stack>
              </ChartCard>
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 7 }}>
              <ChartCard title="Complaints by Category" height={300} delay={200}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.complaint_categories} layout="vertical" margin={{ left: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false} />
                    <XAxis type="number" fontSize={12} allowDecimals={false} />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={isNarrow ? 90 : 140}
                      fontSize={isNarrow ? 9 : 11}
                      tickFormatter={(v: string) => {
                        const label = COMPLAINT_TYPE_LABELS[v as keyof typeof COMPLAINT_TYPE_LABELS] ?? v;
                        return isNarrow && label.length > 12 ? `${label.slice(0, 11)}…` : label;
                      }}
                    />
                    <Tooltip
                      content={
                        <ChartTooltip
                          labelFormatter={(label) =>
                            COMPLAINT_TYPE_LABELS[label as keyof typeof COMPLAINT_TYPE_LABELS] ?? String(label)
                          }
                        />
                      }
                    />
                    <Bar dataKey="count" name="Complaints" fill="#2563eb" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <ChartCard title="Recent Activity" height={300} delay={250} sx={{ overflowY: "auto" }}>
                <Stack spacing={1.5}>
                  {data.recent_activity.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                      No recent activity.
                    </Typography>
                  )}
                  {data.recent_activity.map((item, i) => (
                    <Box key={i} sx={{ pb: 1.5, borderBottom: i < data.recent_activity.length - 1 ? "1px solid" : "none", borderColor: "divider" }}>
                      <Typography variant="body2">
                        {item.event_type.replace(/_/g, " ")}
                        {item.field_name ? ` — ${item.field_name}` : ""}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(item.created_at).toLocaleString()}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </ChartCard>
            </Grid>
          </Grid>
        </Stack>
      )}
    </Box>
  );
}

function DashboardSkeleton() {
  return (
    <Stack spacing={2}>
      <Grid container spacing={2}>
        {[1, 2, 3, 4].map((i) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={i}>
            <Skeleton variant="rounded" height={92} />
          </Grid>
        ))}
      </Grid>
      <Skeleton variant="rounded" height={320} />
    </Stack>
  );
}
