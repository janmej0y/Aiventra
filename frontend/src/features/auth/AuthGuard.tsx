import { Box, CircularProgress } from "@mui/material";
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useCurrentUser } from "./useCurrentUser";

const SKIP_AUTH = import.meta.env.VITE_SKIP_AUTH === "true";

export function AuthGuard({ children }: { children: ReactNode }) {
  const { hasToken, isLoading, isError } = useCurrentUser();

  if (SKIP_AUTH) {
    return <>{children}</>;
  }

  if (!hasToken || isError) {
    return <Navigate to="/login" replace />;
  }

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  return <>{children}</>;
}
