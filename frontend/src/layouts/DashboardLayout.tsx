import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Database,
  CalendarRange,
  History,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useQuery } from "@tanstack/react-query";
import { SystemService } from "@/services/system.service";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/" },
  { icon: Database, label: "Master Data", path: "/master" },
  { icon: CalendarRange, label: "Scheduler", path: "/scheduler" },
  { icon: History, label: "History", path: "/history" },
];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
}) => {
  const location = useLocation();
  const { data: isOnline } = useQuery({
    queryKey: ["system-health"],
    queryFn: SystemService.checkHealth,
    refetchInterval: 10000,
  });

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="w-64 border-r bg-card flex flex-col">
        <div className="h-16 flex items-center gap-2 px-6 border-b font-semibold tracking-tight">
          <div className="w-2.5 h-2.5 bg-primary rounded-full" />
          <span>Timetabling AI</span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className="w-full justify-start gap-3 h-10 text-sm font-medium"
                >
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </Button>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t">
          <div className="flex items-center gap-2 text-xs text-muted-foreground px-2">
            <div
              className={`w-1.5 h-1.5 rounded-full ${isOnline ? "bg-emerald-500" : "bg-destructive"}`}
            />
            <span>System {isOnline ? "Operational" : "Offline"}</span>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col">
        <header className="h-16 flex items-center justify-between px-8 border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center text-sm text-muted-foreground">
            <span>App</span>
            <ChevronRight size={14} className="mx-2" />
            <span className="text-foreground font-medium">
              {navItems.find((i) => i.path === location.pathname)?.label ||
                "Overview"}
            </span>
          </div>
        </header>

        <div className="flex-1 p-8 container max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
};
