import { Box, Grid, Paper, Skeleton, Stack } from "@mui/material";

/** Mirrors the real ComplaintDetailPage layout (header, tabs, two-column grid) so the loading
 * state doesn't jump-cut into a differently-shaped page once data arrives. */
export function ComplaintDetailSkeleton() {
  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
        <Box>
          <Skeleton width={160} height={32} />
          <Skeleton width={280} height={20} sx={{ mt: 0.5 }} />
        </Box>
        <Stack direction="row" spacing={1}>
          <Skeleton variant="rounded" width={80} height={22} />
          <Skeleton variant="rounded" width={90} height={22} />
        </Stack>
      </Stack>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper variant="outlined" sx={{ borderRadius: 2, mb: 3 }}>
            <Stack direction="row" spacing={3} sx={{ px: 2, py: 1.5, borderBottom: "1px solid", borderColor: "divider" }}>
              {[70, 70, 60, 130].map((w, i) => (
                <Skeleton key={i} width={w} height={20} />
              ))}
            </Stack>
            <Box sx={{ p: 2.5 }}>
              <Grid container spacing={2}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <Grid size={{ xs: 12, sm: 6 }} key={i}>
                    <Skeleton width={90} height={14} sx={{ mb: 0.5 }} />
                    <Skeleton width="70%" height={20} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2}>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Skeleton width={80} height={20} sx={{ mb: 1.5 }} />
              <Skeleton variant="rounded" height={36} />
            </Paper>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Skeleton width={140} height={20} sx={{ mb: 1.5 }} />
              <Skeleton height={16} sx={{ mb: 1 }} />
              <Skeleton variant="rounded" height={60} sx={{ mb: 1.5 }} />
              <Skeleton height={16} width="60%" />
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}
