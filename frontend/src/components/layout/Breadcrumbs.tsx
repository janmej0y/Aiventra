import { useMediaQuery, useTheme, Typography } from "@mui/material";
import { ChevronRight } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";

const LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  complaints: "Complaint Inbox",
  new: "New Complaint",
  copilot: "AI Copilot",
  analytics: "Analytics",
  "audit-logs": "Audit Logs",
  admin: "Administration",
  settings: "Settings",
  profile: "Profile",
};

export function Breadcrumbs() {
  const location = useLocation();
  const params = useParams();
  const theme = useTheme();
  const isNarrow = useMediaQuery(theme.breakpoints.down("sm"));
  const allSegments = location.pathname.split("/").filter(Boolean);

  // On narrow screens, only show the current page — the full trail overflows next to the
  // hamburger button and user menu, and the parent is discoverable via the sidebar anyway.
  const segments = isNarrow && allSegments.length > 1 ? allSegments.slice(-1) : allSegments;
  const offset = allSegments.length - segments.length;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0, overflow: "hidden" }}>
      {segments.map((seg, i) => {
        const path = "/" + allSegments.slice(0, offset + i + 1).join("/");
        const isLast = i === segments.length - 1;
        const isId = seg === params.id;
        const label = isId ? `#${seg.slice(0, 8)}` : LABELS[seg] ?? seg;

        return (
          <span key={path} style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
            {i > 0 && <ChevronRight size={13} color="var(--mui-palette-text-secondary, #94a3b8)" />}
            {isLast ? (
              <Typography
                variant="body2"
                fontWeight={600}
                noWrap
                sx={{ overflow: "hidden", textOverflow: "ellipsis" }}
              >
                {label}
              </Typography>
            ) : (
              <Typography
                component={Link}
                to={path}
                variant="body2"
                color="text.secondary"
                noWrap
                sx={{ textDecoration: "none", "&:hover": { color: "text.primary" } }}
              >
                {label}
              </Typography>
            )}
          </span>
        );
      })}
    </div>
  );
}
