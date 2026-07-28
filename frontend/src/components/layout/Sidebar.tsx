import { Box, Drawer, Stack, Tooltip, Typography, useMediaQuery, useTheme } from "@mui/material";
import { ChevronsLeft, ChevronsRight, ShieldCheck } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { setMobileNavOpen, toggleSidebar } from "../../app/uiSlice";
import { navItems } from "./navConfig";

const EXPANDED_WIDTH = 232;
const COLLAPSED_WIDTH = 64;
const MOBILE_DRAWER_WIDTH = 260;

function SidebarHeader({ collapsed }: { collapsed: boolean }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        px: collapsed ? 0 : 2,
        height: 56,
        justifyContent: collapsed ? "center" : "flex-start",
        borderBottom: "1px solid",
        borderColor: "divider",
        flexShrink: 0,
      }}
    >
      <Box
        sx={{
          width: 26,
          height: 26,
          borderRadius: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          bgcolor: (theme) => (theme.palette.mode === "dark" ? "rgba(37,99,235,0.16)" : "rgba(37,99,235,0.08)"),
        }}
      >
        <ShieldCheck size={15} strokeWidth={2.25} color="#2563eb" />
      </Box>
      {!collapsed && (
        <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.01em" }}>
          Aiventra
        </Typography>
      )}
    </Box>
  );
}

function NavLinks({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  return (
    <Stack sx={{ flex: 1, py: 1, px: collapsed ? 1 : 1.5, gap: 0.25, overflowY: "auto" }}>
      {navItems.map((item) => {
        const Icon = item.icon;
        const link = (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onNavigate}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: collapsed ? "7px" : "7px 10px 7px 8px",
              borderRadius: 6,
              borderLeft: "2px solid",
              borderLeftColor: isActive ? "#2563eb" : "transparent",
              textDecoration: "none",
              color: isActive ? "#2563eb" : "inherit",
              background: isActive ? "rgba(37, 99, 235, 0.08)" : "transparent",
              boxShadow: isActive ? "inset 0 0 0 1px rgba(37, 99, 235, 0.12)" : "none",
              fontSize: "0.8125rem",
              fontWeight: isActive ? 600 : 500,
              justifyContent: collapsed ? "center" : "flex-start",
              transition: "background-color 100ms ease-out, color 100ms ease-out, border-color 100ms ease-out, box-shadow 100ms ease-out",
            })}
          >
            <Icon size={17} strokeWidth={2} />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        );
        return collapsed ? (
          <Tooltip key={item.path} title={item.label} placement="right">
            {link}
          </Tooltip>
        ) : (
          link
        );
      })}
    </Stack>
  );
}

export function Sidebar() {
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector((s) => s.ui.sidebarCollapsed);
  const mobileNavOpen = useAppSelector((s) => s.ui.mobileNavOpen);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  if (isMobile) {
    return (
      <Drawer
        open={mobileNavOpen}
        onClose={() => dispatch(setMobileNavOpen(false))}
        ModalProps={{ keepMounted: true }}
        PaperProps={{ sx: { width: MOBILE_DRAWER_WIDTH, bgcolor: "background.paper" } }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <SidebarHeader collapsed={false} />
          <NavLinks collapsed={false} onNavigate={() => dispatch(setMobileNavOpen(false))} />
        </Box>
      </Drawer>
    );
  }

  return (
    <Box
      component="nav"
      sx={{
        width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH,
        flexShrink: 0,
        borderRight: "1px solid",
        borderColor: "divider",
        display: "flex",
        flexDirection: "column",
        transition: "width 150ms cubic-bezier(0.2, 0, 0, 1)",
        bgcolor: "background.paper",
        height: "100vh",
        position: "sticky",
        top: 0,
      }}
    >
      <SidebarHeader collapsed={collapsed} />
      <NavLinks collapsed={collapsed} />

      <Box
        onClick={() => dispatch(toggleSidebar())}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "flex-end",
          px: collapsed ? 0 : 1.5,
          py: 1,
          borderTop: "1px solid",
          borderColor: "divider",
          cursor: "pointer",
          color: "text.secondary",
          "&:hover": { color: "text.primary" },
        }}
      >
        {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
      </Box>
    </Box>
  );
}
