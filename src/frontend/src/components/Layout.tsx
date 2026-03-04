import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Activity,
  Bell,
  BookOpen,
  Calendar,
  Droplets,
  LayoutDashboard,
  Leaf,
  Lightbulb,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import type { Page } from "../App";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetAllAlerts } from "../hooks/useQueries";

interface NavItem {
  id: Page;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface LayoutProps {
  children: ReactNode;
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export default function Layout({
  children,
  currentPage,
  onNavigate,
}: LayoutProps) {
  const { clear, identity } = useInternetIdentity();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: alerts } = useGetAllAlerts();

  const unreadCount = alerts?.filter((a) => !a.isRead).length ?? 0;
  const principal = identity?.getPrincipal().toString() ?? "";
  const shortPrincipal = principal
    ? `${principal.slice(0, 5)}...${principal.slice(-4)}`
    : "";

  const navItems: NavItem[] = [
    {
      id: "dashboard",
      label: "لوحة التحكم",
      sublabel: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "fields",
      label: "إدارة الحقول",
      sublabel: "Fields",
      icon: Leaf,
    },
    {
      id: "sensors",
      label: "قراءات الحساسات",
      sublabel: "Sensors",
      icon: Activity,
    },
    {
      id: "schedule",
      label: "جدول الري",
      sublabel: "Schedule",
      icon: Calendar,
    },
    {
      id: "log",
      label: "سجل الري",
      sublabel: "Log",
      icon: BookOpen,
    },
    {
      id: "alerts",
      label: "التنبيهات",
      sublabel: "Alerts",
      icon: Bell,
      badge: unreadCount,
    },
    {
      id: "recommendations",
      label: "التوصيات",
      sublabel: "Insights",
      icon: Lightbulb,
    },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full relative">
      {/* Subtle depth gradient overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, oklch(0.17 0.028 158 / 0.6) 0%, transparent 30%, oklch(0.11 0.018 158 / 0.4) 100%)",
        }}
      />
      {/* Fine dot pattern for texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage:
            "radial-gradient(circle, oklch(0.94 0.018 155) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      {/* Logo */}
      <div className="relative p-5 border-b border-sidebar-border/60">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.74 0.19 196 / 0.2) 0%, oklch(0.66 0.20 148 / 0.2) 100%)",
              border: "1px solid oklch(0.74 0.19 196 / 0.35)",
              boxShadow: "0 0 18px -5px oklch(0.74 0.19 196 / 0.5)",
            }}
          >
            <img
              src="/assets/generated/irrigation-logo-transparent.dim_120x120.png"
              alt="الري الذكي"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h1 className="text-[15px] font-bold text-sidebar-foreground leading-tight">
              الري الذكي
            </h1>
            <p className="text-[10px] text-sidebar-foreground/40 tracking-wider uppercase">
              Smart Irrigation
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="relative flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                setSidebarOpen(false);
              }}
              className={`sidebar-nav-item w-full ${isActive ? "active" : ""}`}
              data-ocid={`nav.${item.id}.link`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                  isActive
                    ? "bg-primary/15"
                    : "bg-sidebar-accent/40 group-hover:bg-sidebar-accent"
                }`}
              >
                <Icon
                  className={`w-[15px] h-[15px] transition-colors ${isActive ? "text-primary" : ""}`}
                />
              </div>
              <div className="flex-1 text-right min-w-0">
                <div className="leading-tight truncate">{item.label}</div>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <Badge className="h-4 min-w-4 text-[9px] px-1 bg-destructive text-destructive-foreground rounded-full flex-shrink-0">
                  {item.badge}
                </Badge>
              )}
            </button>
          );
        })}
      </nav>

      {/* User section */}
      <div className="relative p-3 border-t border-sidebar-border/60">
        <div
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl"
          style={{ background: "oklch(var(--sidebar-accent) / 0.5)" }}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.74 0.19 196 / 0.3), oklch(0.66 0.20 148 / 0.3))",
              border: "1px solid oklch(0.74 0.19 196 / 0.3)",
            }}
          >
            <span className="text-xs font-bold text-primary">م</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-sidebar-foreground truncate">
              مستخدم النظام
            </p>
            <p className="text-[9px] text-sidebar-foreground/35 font-mono truncate">
              {shortPrincipal}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={clear}
            className="w-7 h-7 text-sidebar-foreground/40 hover:text-destructive flex-shrink-0"
            title="تسجيل الخروج"
            data-ocid="nav.logout.button"
          >
            <LogOut style={{ width: 13, height: 13 }} />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background" dir="rtl">
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex flex-col w-64 fixed right-0 top-0 h-full z-40 bg-sidebar"
        style={{
          borderLeft: "1px solid oklch(var(--sidebar-border) / 0.6)",
        }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm lg:hidden w-full h-full border-none"
          onClick={() => setSidebarOpen(false)}
          aria-label="إغلاق القائمة"
          tabIndex={-1}
        />
      )}

      {/* Mobile Sidebar Panel */}
      <aside
        className={`fixed right-0 top-0 h-full w-72 bg-sidebar z-50 transform transition-transform duration-300 lg:hidden ${
          sidebarOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{ borderLeft: "1px solid oklch(var(--sidebar-border) / 0.6)" }}
      >
        <div className="absolute left-3 top-4 z-10">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(false)}
            className="w-8 h-8"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        <SidebarContent />
      </aside>

      {/* Main content */}
      <main className="flex-1 lg:mr-64 flex flex-col min-h-screen">
        {/* Mobile top bar */}
        <header
          className="lg:hidden flex items-center justify-between px-4 py-3 sticky top-0 z-30"
          style={{
            background: "oklch(var(--card) / 0.95)",
            backdropFilter: "blur(12px)",
            borderBottom: "1px solid oklch(var(--border) / 0.5)",
          }}
        >
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-accent/50 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-primary" />
            <span className="font-bold text-sm text-foreground">
              الري الذكي
            </span>
          </div>
          <div className="relative">
            <button
              type="button"
              onClick={() => onNavigate("alerts")}
              className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-accent/50 transition-colors"
              data-ocid="nav.alerts.link"
            >
              <Bell className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 text-[9px] font-bold bg-destructive text-destructive-foreground rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-auto">{children}</div>

        {/* Footer */}
        <footer className="px-6 py-3.5 text-center text-xs text-muted-foreground/60 border-t border-border/40">
          © {new Date().getFullYear()} — بُني بـ ❤️ باستخدام{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </footer>
      </main>
    </div>
  );
}
