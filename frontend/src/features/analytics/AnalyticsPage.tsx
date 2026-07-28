import { Box, Grid, Paper, Skeleton } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { dashboardApi } from "../../api/endpoints/dashboard";
import { ChartCard } from "../../components/ui/ChartCard";
import { ChartTooltip } from "../../components/ui/ChartTooltip";
import { PageHeader } from "../../components/ui/PageHeader";
import { COMPLAINT_TYPE_LABELS } from "../../types/enums";

const RANGES = ["7d", "30d", "ytd"] as const;
type Range = (typeof RANGES)[number];
const RANGE_LABELS: Record<Range, string> = { "7d": "Last 7 days", "30d": "Last 30 days", ytd: "YTD" };

/** Visual-only for now — the dashboard endpoint has no date-range query param yet, so this
 * doesn't refetch data. Wire it up once the backend supports a date filter; a toggle that looks
 * functional but silently does nothing would be worse than not having it. */
function DateRangeToolbar({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  return (
    <div className="tw:inline-flex tw:rounded-md tw:border tw:border-slate-200 tw:p-0.5 tw:dark:border-zinc-800">
      {RANGES.map((r) => (
        <button
          key={r}
          type="button"
          onClick={() => onChange(r)}
          className={`tw:rounded tw:px-2.5 tw:py-1 tw:text-xs tw:font-medium tw:transition-colors tw:duration-100 ${
            value === r
              ? "tw:bg-slate-900 tw:text-white tw:dark:bg-zinc-100 tw:dark:text-zinc-900"
              : "tw:text-slate-500 tw:hover:text-slate-900 tw:dark:text-zinc-500 tw:dark:hover:text-zinc-100"
          }`}
        >
          {RANGE_LABELS[r]}
        </button>
      ))}
    </div>
  );
}

function AnalyticsSkeleton() {
  return (
    <Grid container spacing={2}>
      {[0, 1].map((i) => (
        <Grid size={{ xs: 12 }} key={i}>
          <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2.5 }, borderRadius: 2, height: 380 }}>
            <Skeleton width={200} height={24} sx={{ mb: 2 }} />
            <Skeleton variant="rounded" height="85%" />
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
}

export default function AnalyticsPage() {
  const [range, setRange] = useState<Range>("30d");
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: dashboardApi.overview,
  });

  return (
    <Box>
      <PageHeader
        title="Analytics"
        subtitle="Trend analysis for annual product quality review (APQR) and complaint patterns"
        actions={<DateRangeToolbar value={range} onChange={setRange} />}
      />
      {isLoading || !data ? (
        <AnalyticsSkeleton />
      ) : (
      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <ChartCard title="Complaint Volume by Month" height={380} delay={0}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthly_trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="period" fontSize={12} />
                <YAxis fontSize={12} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Legend />
                <Bar dataKey="count" name="Complaints" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <ChartCard title="Complaint Categories" height={380} delay={100}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.complaint_categories}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis
                  dataKey="label"
                  fontSize={11}
                  tickFormatter={(v: string) => COMPLAINT_TYPE_LABELS[v as keyof typeof COMPLAINT_TYPE_LABELS] ?? v}
                  angle={-25}
                  textAnchor="end"
                  height={70}
                />
                <YAxis fontSize={12} allowDecimals={false} />
                <Tooltip
                  content={
                    <ChartTooltip
                      labelFormatter={(l) =>
                        COMPLAINT_TYPE_LABELS[l as keyof typeof COMPLAINT_TYPE_LABELS] ?? String(l)
                      }
                    />
                  }
                />
                <Bar dataKey="count" name="Complaints" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>
      </Grid>
      )}
    </Box>
  );
}
