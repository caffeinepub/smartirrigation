import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Loader2,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import {
  type Ingredient,
  matchIngredient,
  parseIngredientList,
} from "../../data/ingredients";
import { StatusBadge } from "./StatusBadge";

interface CheckResult {
  term: string;
  match: Ingredient | undefined;
}

export function ChecklistPage() {
  const [text, setText] = useState("");
  const [results, setResults] = useState<CheckResult[] | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const handleCheck = async () => {
    if (!text.trim()) return;
    setIsChecking(true);
    // Simulate slight processing delay for UX
    await new Promise((r) => setTimeout(r, 300));
    const terms = parseIngredientList(text);
    const checked: CheckResult[] = terms.map((term) => ({
      term,
      match: matchIngredient(term),
    }));
    setResults(checked);
    setIsChecking(false);
  };

  const haramCount =
    results?.filter((r) => r.match?.status === "haram").length ?? 0;
  const mashbouhCount =
    results?.filter((r) => r.match?.status === "mashbouh").length ?? 0;
  const unknownCount = results?.filter((r) => !r.match).length ?? 0;
  const halalCount =
    results?.filter((r) => r.match?.status === "halal").length ?? 0;

  const overallStatus =
    haramCount > 0 ? "haram" : mashbouhCount > 0 ? "mashbouh" : "halal";

  const statusRowConfig = {
    halal: "border-r-2 border-halal/60 bg-halal-bg/50",
    haram: "border-r-2 border-haram/60 bg-haram-bg/50",
    mashbouh: "border-r-2 border-mashbouh/60 bg-mashbouh-bg/50",
  };

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground mb-2">
          فحص قائمة المكونات
        </h1>
        <p className="text-muted-foreground">
          الصق قائمة المكونات من ملصق المنتج وسنفحصها تلقائياً
        </p>
      </div>

      {/* Input area */}
      <div className="bg-card rounded-2xl border border-border/60 shadow-card p-6 mb-6">
        <label
          htmlFor="checklist-textarea"
          className="block text-sm font-semibold text-foreground mb-3"
        >
          📋 أدخل قائمة المكونات
        </label>
        <Textarea
          id="checklist-textarea"
          data-ocid="checklist.textarea"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            "الصق المكونات هنا مفصولة بفواصل أو أسطر...\n\nمثال:\nجيلاتين، سكر، حمض الليمون\nليسيثين، ملح"
          }
          className="min-h-36 text-sm bg-background/50 border-border/60 focus:border-primary/50 resize-none leading-relaxed"
          dir="auto"
        />
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-muted-foreground">
            يمكن الفصل بالفواصل (,) أو الأسطر الجديدة
          </p>
          <div className="flex gap-2">
            {results && (
              <Button
                variant="outline"
                onClick={() => {
                  setResults(null);
                  setText("");
                }}
                className="text-sm"
              >
                مسح
              </Button>
            )}
            <Button
              data-ocid="checklist.submit_button"
              onClick={handleCheck}
              disabled={!text.trim() || isChecking}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
            >
              {isChecking ? (
                <>
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  جارٍ الفحص...
                </>
              ) : (
                "🔍 فحص المكونات"
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Results */}
      {results && (
        <div className="animate-fade-in">
          {/* Summary */}
          <div
            className={`rounded-2xl border p-5 mb-6 ${
              haramCount > 0
                ? "bg-haram-bg border-haram/30"
                : mashbouhCount > 0
                  ? "bg-mashbouh-bg border-mashbouh/30"
                  : "bg-halal-bg border-halal/30"
            }`}
          >
            <div className="flex items-start gap-4">
              <span className="text-3xl flex-shrink-0">
                {haramCount > 0 ? "🚫" : mashbouhCount > 0 ? "⚠️" : "✅"}
              </span>
              <div>
                <h2 className="font-bold text-foreground text-lg mb-1">
                  {haramCount > 0
                    ? "المنتج يحتوي على مكونات محرمة"
                    : mashbouhCount > 0
                      ? "المنتج يحتوي على مكونات مشبوهة"
                      : "جميع المكونات المعروفة حلال"}
                </h2>
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                  <span className="text-halal-text font-medium">
                    ✓ حلال: {halalCount}
                  </span>
                  <span className="text-haram-text font-medium">
                    ✗ حرام: {haramCount}
                  </span>
                  <span className="text-mashbouh-text font-medium">
                    ⚠ مشبوه: {mashbouhCount}
                  </span>
                  {unknownCount > 0 && (
                    <span className="text-muted-foreground">
                      ❓ غير معروف: {unknownCount}
                    </span>
                  )}
                </div>
              </div>
              <div className="mr-auto flex-shrink-0">
                <StatusBadge status={overallStatus} size="md" />
              </div>
            </div>
          </div>

          {/* Results table */}
          <div
            data-ocid="checklist.results.list"
            className="bg-card rounded-2xl border border-border/60 shadow-card overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-border/40">
              <h3 className="font-semibold text-foreground">
                تفاصيل الفحص ({results.length} مكوّن)
              </h3>
            </div>
            <div className="divide-y divide-border/40">
              {results.map((result, idx) => (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: results are static after submission
                  key={idx}
                  className={`flex items-center gap-4 px-5 py-4 ${
                    result.match
                      ? statusRowConfig[result.match.status]
                      : "border-r-2 border-muted"
                  }`}
                >
                  <div className="flex-shrink-0">
                    {!result.match ? (
                      <HelpCircle className="w-5 h-5 text-muted-foreground" />
                    ) : result.match.status === "halal" ? (
                      <CheckCircle className="w-5 h-5 text-halal" />
                    ) : result.match.status === "haram" ? (
                      <XCircle className="w-5 h-5 text-haram" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-mashbouh" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-foreground">
                        {result.term}
                      </span>
                      {result.match && (
                        <span className="text-xs text-muted-foreground">
                          ← {result.match.name}
                        </span>
                      )}
                    </div>
                    {result.match ? (
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                        {result.match.description}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        لم يتم التعرف على هذا المكوّن في قاعدة البيانات
                      </p>
                    )}
                  </div>
                  <div className="flex-shrink-0">
                    {result.match ? (
                      <StatusBadge status={result.match.status} size="sm" />
                    ) : (
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                        غير معروف
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Help text */}
      {!results && (
        <div className="bg-accent/30 border border-border/40 rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-2 text-sm">
            💡 كيفية الاستخدام
          </h3>
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            <li>• اقرأ مكونات المنتج من الملصق الخلفي</li>
            <li>• الصق القائمة كاملة في مربع النص أعلاه</li>
            <li>
              • يمكن الفصل بالفاصلة (,) أو الفاصلة العربية (،) أو سطر جديد
            </li>
            <li>• اضغط "فحص المكونات" لرؤية النتيجة الفورية</li>
          </ul>
        </div>
      )}
    </main>
  );
}
