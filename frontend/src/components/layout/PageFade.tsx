import { Box } from "@mui/material";
import { useLocation, useOutlet } from "react-router-dom";

/** Fast (100ms) fade-in on route change so navigation doesn't feel like a hard cut. */
export function PageFade() {
  const location = useLocation();
  const outlet = useOutlet();

  return (
    <Box key={location.pathname} sx={{ animation: "aiventra-page-fade 100ms ease-out" }}>
      {outlet}
      <style>{`
        @keyframes aiventra-page-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </Box>
  );
}
