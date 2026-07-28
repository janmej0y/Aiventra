import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "../components/layout/AppLayout";
import { AuthGuard } from "../features/auth/AuthGuard";
import LoginPage from "../features/auth/LoginPage";
import { PageLoader } from "../components/ui/PageLoader";

const DashboardPage = lazy(() => import("../features/dashboard/DashboardPage"));
const ComplaintInboxPage = lazy(() => import("../features/complaints/ComplaintInboxPage"));
const ComplaintDetailPage = lazy(() => import("../features/complaints/ComplaintDetailPage"));
const CreateComplaintPage = lazy(() => import("../features/complaints/CreateComplaintPage"));
const CopilotPage = lazy(() => import("../features/copilot/CopilotPage"));
const AnalyticsPage = lazy(() => import("../features/analytics/AnalyticsPage"));
const AuditLogsPage = lazy(() => import("../features/audit/AuditLogsPage"));
const AdminPage = lazy(() => import("../features/admin/AdminPage"));
const SettingsPage = lazy(() => import("../features/settings/SettingsPage"));
const ProfilePage = lazy(() => import("../features/settings/ProfilePage"));

function withSuspense(node: React.ReactNode) {
  return <Suspense fallback={<PageLoader />}>{node}</Suspense>;
}

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    path: "/",
    element: (
      <AuthGuard>
        <AppLayout />
      </AuthGuard>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: withSuspense(<DashboardPage />) },
      { path: "complaints", element: withSuspense(<ComplaintInboxPage />) },
      { path: "complaints/new", element: withSuspense(<CreateComplaintPage />) },
      { path: "complaints/:id", element: withSuspense(<ComplaintDetailPage />) },
      { path: "copilot", element: withSuspense(<CopilotPage />) },
      { path: "analytics", element: withSuspense(<AnalyticsPage />) },
      { path: "audit-logs", element: withSuspense(<AuditLogsPage />) },
      { path: "admin", element: withSuspense(<AdminPage />) },
      { path: "settings", element: withSuspense(<SettingsPage />) },
      { path: "settings/profile", element: withSuspense(<ProfilePage />) },
      { path: "*", element: <Navigate to="/dashboard" replace /> },
    ],
  },
]);
