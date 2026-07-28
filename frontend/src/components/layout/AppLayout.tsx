import { Box } from "@mui/material";
import { CommandPalette } from "./CommandPalette";
import { PageFade } from "./PageFade";
import { Sidebar } from "./Sidebar";
import { ToastHost } from "./ToastHost";
import { Topbar } from "./Topbar";

export function AppLayout() {
  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <Topbar />
        <Box
          component="main"
          sx={{ flex: 1, p: { xs: 1.5, sm: 2, md: 3 }, bgcolor: "background.default", minWidth: 0, overflowX: "hidden" }}
        >
          <PageFade />
        </Box>
      </Box>
      <CommandPalette />
      <ToastHost />
    </Box>
  );
}
