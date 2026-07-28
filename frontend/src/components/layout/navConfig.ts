import {
  BarChart3,
  Inbox,
  LayoutDashboard,
  ScrollText,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";

export interface NavItem {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
}

export const navItems: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Complaint Inbox", path: "/complaints", icon: Inbox },
  { label: "AI Copilot", path: "/copilot", icon: Sparkles },
  { label: "Analytics", path: "/analytics", icon: BarChart3 },
  { label: "Audit Logs", path: "/audit-logs", icon: ScrollText },
  { label: "Administration", path: "/admin", icon: Users },
  { label: "Settings", path: "/settings", icon: Settings },
];
