import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronLeft, Search } from "lucide-react";
import { useState } from "react";
import type { HalalPage } from "../../HalalApp";
import { INGREDIENTS_DB } from "../../data/ingredients";

interface HomePageProps {
  onNavigate: (page: HalalPage) => void;
  onSearchQuery: (query: string) => void;
}

export function HomePage({ onNavigate, onSearchQuery }: HomePageProps) {
  const [query, setQuery] = useState("");

  const stats = {
    total: INGREDIENTS_DB.length,
    halal: INGREDIENTS_DB.filter((i) => i.status === "halal").length,
    haram: INGREDIENTS_DB.filter((i) => i.status === "haram").length,
    mashbouh: INGREDIENTS_DB.filter((i) => i.status === "mashbouh").length,
  };

  const handleSearch = () => {
    if (query.trim()) {
      onSearchQuery(query);
      onNavigate("search");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <main className="min-h-screen geo-pattern">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="hero-glow absolute inset-0 pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 py-16 sm:py-24 text-center relative">
          {/* Decorative crescent */}
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-semibold px-4 py-2 rounded-full mb-6 border border-primary/20">
            <span className="text-base">☽</span>
            <span>قاعدة بيانات المكونات الغذائية</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold text-foreground mb-4 leading-tight">
            اعرف ما تأكله
            <br />
            <span className="text-primary">بكل ثقة ويقين</span>
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            تحقق من حكم المكونات الغذائية وفق أحكام الشريعة الإسلامية. قاعدة
            بيانات شاملة تضم {stats.total} مكوناً مصنفاً بدقة.
          </p>

          {/* Search bar */}
          <div className="max-w-xl mx-auto flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                data-ocid="search.input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="ابحث عن مكوّن... مثل: جيلاتين، E120"
                className="pr-10 h-12 text-base bg-card border-border/80 focus:border-primary/60"
                dir="auto"
              />
            </div>
            <Button
              onClick={handleSearch}
              className="h-12 px-5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-glow"
            >
              بحث
            </Button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-5xl mx-auto px-4 pb-12">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12">
          {[
            {
              label: "إجمالي المكونات",
              value: stats.total,
              color: "text-foreground",
              bg: "bg-secondary",
              border: "border-border",
            },
            {
              label: "حلال ✓",
              value: stats.halal,
              color: "text-halal-text",
              bg: "bg-halal-bg",
              border: "border-halal/30",
            },
            {
              label: "حرام ✗",
              value: stats.haram,
              color: "text-haram-text",
              bg: "bg-haram-bg",
              border: "border-haram/30",
            },
            {
              label: "مشبوه ⚠",
              value: stats.mashbouh,
              color: "text-mashbouh-text",
              bg: "bg-mashbouh-bg",
              border: "border-mashbouh/30",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`${stat.bg} border ${stat.border} rounded-2xl p-5 text-center shadow-xs`}
            >
              <div
                className={`font-display text-3xl font-bold ${stat.color} mb-1`}
              >
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* CTA buttons */}
        <div className="grid sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onNavigate("checklist")}
            className="group bg-card border border-border/60 hover:border-primary/40 rounded-2xl p-6 text-right transition-all duration-200 hover:shadow-card-hover hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-foreground text-lg mb-2">
                  فحص قائمة المكونات
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  الصق قائمة مكونات منتج غذائي كاملة وافحصها دفعة واحدة
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                <span className="text-lg">📋</span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-primary text-sm font-semibold mt-4">
              ابدأ الفحص
              <ChevronLeft className="w-4 h-4" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("search")}
            className="group bg-card border border-border/60 hover:border-primary/40 rounded-2xl p-6 text-right transition-all duration-200 hover:shadow-card-hover hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-foreground text-lg mb-2">
                  استعراض جميع المكونات
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  تصفح قاعدة البيانات الكاملة مع التصفية حسب الفئة والحكم
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                <span className="text-lg">🔍</span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-primary text-sm font-semibold mt-4">
              استعراض
              <ChevronLeft className="w-4 h-4" />
            </div>
          </button>
        </div>

        {/* Quick examples */}
        <div className="mt-10">
          <h2 className="font-semibold text-foreground mb-4">
            مكونات يكثر السؤال عنها
          </h2>
          <div className="flex flex-wrap gap-2">
            {[
              "جيلاتين",
              "E120",
              "ليسيثين",
              "مونوجليسيريدات",
              "كارمين",
              "بكتين",
              "E471",
              "صمغ الغوار",
            ].map((term) => (
              <button
                type="button"
                key={term}
                onClick={() => {
                  onSearchQuery(term);
                  onNavigate("search");
                }}
                className="text-sm bg-accent/60 hover:bg-accent text-accent-foreground px-3 py-1.5 rounded-full border border-border/40 transition-colors hover:border-primary/30"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
