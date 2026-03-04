import { cn } from "@/lib/utils";
import type { Ingredient } from "../../data/ingredients";
import { StatusBadge } from "./StatusBadge";

interface IngredientCardProps {
  ingredient: Ingredient;
  onClick?: () => void;
  index?: number;
  className?: string;
}

export function IngredientCard({
  ingredient,
  onClick,
  index = 1,
  className,
}: IngredientCardProps) {
  const cardBorderClass = {
    halal: "card-halal",
    haram: "card-haram",
    mashbouh: "card-mashbouh",
  }[ingredient.status];

  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") onClick();
            }
          : undefined
      }
      data-ocid={`search.result.item.${index}`}
      className={cn(
        "bg-card rounded-xl shadow-card border border-border/60 p-4 transition-all duration-200",
        cardBorderClass,
        onClick &&
          "cursor-pointer hover:shadow-card-hover hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-foreground text-base leading-tight">
              {ingredient.name}
            </h3>
            {ingredient.eNumber && (
              <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded font-mono">
                {ingredient.eNumber}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            {ingredient.nameEn}
          </p>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className="text-xs bg-accent/60 text-accent-foreground px-2 py-0.5 rounded-full">
              {ingredient.category}
            </span>
            <span className="text-xs text-muted-foreground">
              {ingredient.source}
            </span>
          </div>
        </div>
        <div className="flex-shrink-0">
          <StatusBadge status={ingredient.status} size="sm" />
        </div>
      </div>
      {onClick && (
        <p className="text-xs text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
          {ingredient.description}
        </p>
      )}
    </div>
  );
}
