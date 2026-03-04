import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ChevronRight } from "lucide-react";
import type { Ingredient } from "../../data/ingredients";
import { StatusBadge } from "./StatusBadge";

interface IngredientDetailProps {
  ingredient: Ingredient;
  onBack: () => void;
}

const sourceIcon: Record<string, string> = {
  نباتي: "🌿",
  "نباتي/تخمير": "🌿",
  "نباتي/اصطناعي": "🌿",
  "نباتي/حيواني": "❓",
  حيواني: "🐄",
  حشري: "🐛",
  كيميائي: "⚗️",
  "كيميائي/قطران": "⚗️",
  معدني: "💎",
  تخمير: "🧪",
  ميكروبي: "🧫",
  غاز: "💨",
  "غير محدد": "❓",
  "حيواني/ميكروبي": "❓",
};

export function IngredientDetail({
  ingredient,
  onBack,
}: IngredientDetailProps) {
  const statusConfig = {
    halal: {
      banner: "bg-halal-bg border-halal/20",
      title: "هذا المكوّن حلال",
      subtitle: "يُسمح باستخدامه وفق أحكام الشريعة الإسلامية",
      icon: "✅",
    },
    haram: {
      banner: "bg-haram-bg border-haram/20",
      title: "هذا المكوّن حرام",
      subtitle: "يُحظر تناوله وفق أحكام الشريعة الإسلامية",
      icon: "🚫",
    },
    mashbouh: {
      banner: "bg-mashbouh-bg border-mashbouh/20",
      title: "هذا المكوّن مشبوه",
      subtitle: "يجب التحقق من مصدره قبل الاستخدام",
      icon: "⚠️",
    },
  };

  const config = statusConfig[ingredient.status];

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      {/* Back button */}
      <Button
        data-ocid="ingredient.back.button"
        variant="ghost"
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-muted-foreground hover:text-foreground -mr-2"
      >
        <ChevronRight className="w-4 h-4" />
        العودة إلى النتائج
      </Button>

      {/* Status banner */}
      <div
        data-ocid="ingredient.status.card"
        className={`rounded-2xl border p-6 mb-6 ${config.banner}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-foreground">
                {ingredient.name}
              </h1>
              {ingredient.eNumber && (
                <span className="text-sm text-muted-foreground bg-background/60 px-2 py-0.5 rounded font-mono border border-border/40">
                  {ingredient.eNumber}
                </span>
              )}
            </div>
            <p className="text-muted-foreground">{ingredient.nameEn}</p>
          </div>
          <div className="flex flex-col items-center gap-1 flex-shrink-0">
            <span className="text-3xl">{config.icon}</span>
            <StatusBadge status={ingredient.status} size="md" />
          </div>
        </div>

        <Separator className="my-4 opacity-40" />

        <div className="space-y-1">
          <h2 className="font-semibold text-foreground">{config.title}</h2>
          <p className="text-sm text-muted-foreground">{config.subtitle}</p>
        </div>
      </div>

      {/* Details grid */}
      <div className="bg-card rounded-2xl border border-border/60 shadow-card overflow-hidden mb-6">
        <div className="grid grid-cols-2 divide-x divide-x-reverse divide-border/40">
          <div className="p-4 border-b border-border/40">
            <p className="text-xs text-muted-foreground mb-1">الفئة</p>
            <p className="font-semibold text-foreground">
              {ingredient.category}
            </p>
          </div>
          <div className="p-4 border-b border-border/40">
            <p className="text-xs text-muted-foreground mb-1">المصدر</p>
            <p className="font-semibold text-foreground flex items-center gap-1.5">
              <span>{sourceIcon[ingredient.source] ?? "📌"}</span>
              {ingredient.source}
            </p>
          </div>
          {ingredient.eNumber && (
            <div className="p-4">
              <p className="text-xs text-muted-foreground mb-1">رقم E</p>
              <p className="font-semibold text-foreground font-mono">
                {ingredient.eNumber}
              </p>
            </div>
          )}
          <div className="p-4">
            <p className="text-xs text-muted-foreground mb-1">الحالة</p>
            <StatusBadge status={ingredient.status} size="sm" />
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="bg-card rounded-2xl border border-border/60 shadow-card p-6 mb-6">
        <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
          <span>📖</span> تفسير الحكم
        </h3>
        <p className="text-muted-foreground leading-relaxed">
          {ingredient.description}
        </p>
      </div>

      {/* Usage examples */}
      {ingredient.usageExamples && ingredient.usageExamples.length > 0 && (
        <div className="bg-card rounded-2xl border border-border/60 shadow-card p-6">
          <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <span>🍽️</span> أمثلة على الاستخدام في الغذاء
          </h3>
          <ul className="space-y-2">
            {ingredient.usageExamples.map((example) => (
              <li
                key={example}
                className="flex items-start gap-2 text-muted-foreground"
              >
                <span className="text-primary mt-0.5 flex-shrink-0">•</span>
                {example}
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
