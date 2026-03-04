import { cn } from "@/lib/utils";
import { Home, List, Search, Shield } from "lucide-react";
import type { HalalPage } from "../../HalalApp";

interface HalalNavProps {
  currentPage: HalalPage;
  onNavigate: (page: HalalPage) => void;
}

const navItems: {
  page: HalalPage;
  label: string;
  icon: React.ReactNode;
  ocid: string;
}[] = [
  {
    page: "home",
    label: "الرئيسية",
    icon: <Home className="w-4 h-4" />,
    ocid: "nav.home.link",
  },
  {
    page: "search",
    label: "البحث",
    icon: <Search className="w-4 h-4" />,
    ocid: "nav.search.link",
  },
  {
    page: "checklist",
    label: "فحص القائمة",
    icon: <List className="w-4 h-4" />,
    ocid: "nav.checklist.link",
  },
  {
    page: "admin",
    label: "لوحة التحكم",
    icon: <Shield className="w-4 h-4" />,
    ocid: "nav.admin.link",
  },
];

export function HalalNav({ currentPage, onNavigate }: HalalNavProps) {
  return (
    <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border/60 shadow-xs">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="flex items-center gap-2 group"
            aria-label="الصفحة الرئيسية"
          >
            <div className="w-8 h-8 rounded-lg overflow-hidden bg-primary/10 flex items-center justify-center shadow-glow">
              <img
                src="/assets/generated/halal-logo-transparent.dim_200x200.png"
                alt="شعار"
                className="w-7 h-7 object-contain"
              />
            </div>
            <div className="hidden sm:block">
              <span className="font-display font-bold text-foreground text-sm leading-none block">
                كاشف المكونات
              </span>
              <span className="text-xs text-primary font-medium">
                الحلال والحرام
              </span>
            </div>
          </button>

          {/* Navigation */}
          <nav className="flex items-center gap-1">
            {navItems.map((item) => (
              <button
                type="button"
                key={item.page}
                data-ocid={item.ocid}
                onClick={() => onNavigate(item.page)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  "hover:bg-accent/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  currentPage === item.page
                    ? "nav-active"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="hidden sm:block">{item.icon}</span>
                <span className="text-xs sm:text-sm">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
