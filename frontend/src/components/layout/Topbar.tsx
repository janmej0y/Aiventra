import {
  Avatar,
  Box,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { LogOut, Menu as MenuIcon, Moon, Search, Sun, User as UserIcon } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { tokenStorage } from "../../api/client";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { setCommandPaletteOpen, setMobileNavOpen } from "../../app/uiSlice";
import { logout } from "../../features/auth/authSlice";
import { useColorMode } from "../../theme/ThemeContext";
import { Breadcrumbs } from "./Breadcrumbs";

export function Topbar() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { mode, toggleMode } = useColorMode();
  const user = useAppSelector((s) => s.auth.user);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const isMac = navigator.platform.toUpperCase().includes("MAC");
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const isNarrow = useMediaQuery(theme.breakpoints.down("sm"));

  const handleLogout = () => {
    tokenStorage.clear();
    dispatch(logout());
    navigate("/login");
  };

  const initials = user?.full_name
    ? user.full_name
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  return (
    <Box
      sx={{
        height: 56,
        borderBottom: "1px solid",
        borderColor: "divider",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        px: { xs: 1.5, sm: 2.5 },
        position: "sticky",
        top: 0,
        bgcolor: "background.paper",
        zIndex: 10,
        gap: 1,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 0 }}>
        {isMobile && (
          <IconButton size="small" onClick={() => dispatch(setMobileNavOpen(true))} aria-label="Open navigation">
            <MenuIcon size={18} />
          </IconButton>
        )}
        <Box sx={{ minWidth: 0, overflow: "hidden" }}>
          <Breadcrumbs />
        </Box>
      </Stack>

      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ flexShrink: 0 }}>
        <Box
          onClick={() => dispatch(setCommandPaletteOpen(true))}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            px: isNarrow ? 0.875 : 1.25,
            py: 0.625,
            borderRadius: 1.5,
            border: "1px solid",
            borderColor: "divider",
            cursor: "pointer",
            color: "text.secondary",
            mr: 0.5,
            transition: "background-color 100ms ease-out, border-color 100ms ease-out",
            "&:hover": { bgcolor: "action.hover", borderColor: "primary.main" },
          }}
        >
          <Search size={14} />
          {!isNarrow && <Typography variant="caption">Search…</Typography>}
          {!isMobile && (
            <Typography
              variant="caption"
              sx={{
                px: 0.5,
                borderRadius: 0.5,
                bgcolor: "action.selected",
                fontFamily: "monospace",
                fontSize: "0.65rem",
              }}
            >
              {isMac ? "⌘K" : "Ctrl+K"}
            </Typography>
          )}
        </Box>

        <IconButton size="small" onClick={toggleMode} aria-label="Toggle dark mode">
          {mode === "light" ? <Moon size={17} /> : <Sun size={17} />}
        </IconButton>

        <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ ml: 0.5 }}>
          <Avatar
            sx={{
              width: 28,
              height: 28,
              fontSize: "0.7rem",
              fontWeight: 700,
              bgcolor: "primary.main",
              boxShadow: "0 0 0 2px rgba(37,99,235,0.12)",
            }}
          >
            {initials}
          </Avatar>
        </IconButton>
        <Menu anchorEl={anchorEl} open={!!anchorEl} onClose={() => setAnchorEl(null)}>
          <Box sx={{ px: 2, py: 1 }}>
            <Typography variant="body2" fontWeight={600}>
              {user?.full_name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user?.email}
            </Typography>
          </Box>
          <Divider />
          <MenuItem onClick={() => { setAnchorEl(null); navigate("/settings/profile"); }}>
            <UserIcon size={15} style={{ marginRight: 10 }} /> Profile
          </MenuItem>
          <MenuItem onClick={handleLogout}>
            <LogOut size={15} style={{ marginRight: 10 }} /> Sign out
          </MenuItem>
        </Menu>
      </Stack>
    </Box>
  );
}
