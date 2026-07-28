import { Box, Stack, Typography } from "@mui/material";
import { Circle } from "lucide-react";
import type { ComplaintHistoryOut } from "../../types/complaint";

export function ComplaintTimeline({ history }: { history: ComplaintHistoryOut[] }) {
  if (history.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No history recorded yet.
      </Typography>
    );
  }

  return (
    <Stack spacing={0}>
      {history.map((h, i) => (
        <Box key={h.id} sx={{ display: "flex", gap: 1.5 }}>
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Circle size={9} fill="#2563eb" color="#2563eb" />
            {i < history.length - 1 && <Box sx={{ width: "1px", flex: 1, bgcolor: "divider", my: 0.5 }} />}
          </Box>
          <Box sx={{ pb: 2.5 }}>
            <Typography variant="body2" fontWeight={600}>
              {h.event_type.replace(/_/g, " ")}
              {h.field_name && ` — ${h.field_name}`}
            </Typography>
            {h.old_value && h.new_value && (
              <Typography variant="caption" color="text.secondary">
                {h.old_value} → {h.new_value}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
              {new Date(h.created_at).toLocaleString()}
            </Typography>
          </Box>
        </Box>
      ))}
    </Stack>
  );
}
