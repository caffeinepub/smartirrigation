import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  INGREDIENTS_DB,
  type Ingredient,
  type IngredientStatus,
  searchIngredients,
} from "../../data/ingredients";
import { IngredientCard } from "./IngredientCard";
import { IngredientDetail } from "./IngredientDetail";

interface SearchPageProps {
  initialQuery?: string;
}

type FilterTab = "all" | IngredientStatus;

export function SearchPage({ initialQuery = "" }: SearchPageProps) {
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<FilterTab>("all");
  const [selectedIngredient, setSelectedIngredient] =
    useState<Ingredient | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = searchIngredients(
    query,
    filter === "all" ? undefined : filter,
  );

  const counts = {
    all: searchIngredients(query).length,
    halal: searchIngredients(query, "halal").length,
    haram: searchIngredients(query, "haram").length,
    mashbouh: searchIngredients(query, "mashbouh").length,
  };

  if (selectedIngredient) {
    return (
      <IngredientDetail
        ingredient={selectedIngredient}
        onBack={() => setSelectedIngredient(null)}
      />
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      {/* Search bar */}
      <div className="relative mb-6">
        <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
        <Input
          ref={inputRef}
          data-ocid="search.input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث باسم المكوّن أو رقم E أو الفئة..."
          className="pr-12 pl-12 h-13 text-base bg-card border-border/80 focus:border-primary/60 rounded-xl"
          dir="auto"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="مسح البحث"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <Tabs
        value={filter}
        onValueChange={(v) => setFilter(v as FilterTab)}
        className="mb-6"
      >
        <TabsList className="bg-muted/60 border border-border/40 p-1 rounded-xl h-auto gap-1 flex-wrap">
          <TabsTrigger
            data-ocid="search.all.tab"
            value="all"
            className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-xs text-sm px-4 py-2"
          >
            الكل
            <span className="mr-1.5 text-xs text-muted-foreground">
              ({counts.all})
            </span>
          </TabsTrigger>
          <TabsTrigger
            data-ocid="search.halal.tab"
            value="halal"
            className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-xs text-sm px-4 py-2 data-[state=active]:text-halal-text"
          >
            ✓ حلال
            <span className="mr-1.5 text-xs text-muted-foreground">
              ({counts.halal})
            </span>
          </TabsTrigger>
          <TabsTrigger
            data-ocid="search.haram.tab"
            value="haram"
            className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-xs text-sm px-4 py-2 data-[state=active]:text-haram-text"
          >
            ✗ حرام
            <span className="mr-1.5 text-xs text-muted-foreground">
              ({counts.haram})
            </span>
          </TabsTrigger>
          <TabsTrigger
            data-ocid="search.mashbouh.tab"
            value="mashbouh"
            className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-xs text-sm px-4 py-2 data-[state=active]:text-mashbouh-text"
          >
            ⚠ مشبوه
            <span className="mr-1.5 text-xs text-muted-foreground">
              ({counts.mashbouh})
            </span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Results header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-foreground">
          {query ? `نتائج البحث عن "${query}"` : "جميع المكونات"}
        </h2>
        <span className="text-sm text-muted-foreground">
          {results.length} من {INGREDIENTS_DB.length}
        </span>
      </div>

      {/* Results list */}
      {results.length === 0 ? (
        <div data-ocid="search.results.list" className="text-center py-16">
          <div className="text-4xl mb-4">🔍</div>
          <p className="text-muted-foreground font-medium">
            لا توجد نتائج لـ "{query}"
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            جرب بحثاً مختلفاً أو استخدم رقم E
          </p>
        </div>
      ) : (
        <div
          data-ocid="search.results.list"
          className="grid gap-3 sm:grid-cols-2"
        >
          {results.map((ingredient, idx) => (
            <IngredientCard
              key={ingredient.id}
              ingredient={ingredient}
              index={idx + 1}
              onClick={() => setSelectedIngredient(ingredient)}
            />
          ))}
        </div>
      )}
    </main>
  );
}
