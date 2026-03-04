import { cn } from "@/lib/utils";
import type { IngredientStatus } from "../../data/ingredients";
import { STATUS_LABELS } from "../../data/ingredients";

interface StatusBadgeProps {
  status: IngredientStatus;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function StatusBadge({
  status,
  className,
  size = "md",
}: StatusBadgeProps) {
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-2.5 py-1",
    lg: "text-base px-3 py-1.5",
  };

  const statusClasses = {
    halal: "badge-halal",
    haram: "badge-haram",
    mashbouh: "badge-mashbouh",
  };

  const icons = {
    halal: "✓",
    haram: "✗",
    mashbouh: "⚠",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold",
        sizeClasses[size],
        statusClasses[status],
        className,
      )}
    >
      <span className="text-[0.9em]">{icons[status]}</span>
      {STATUS_LABELS[status]}
    </span>
  );
}
