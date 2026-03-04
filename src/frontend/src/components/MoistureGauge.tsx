interface MoistureGaugeProps {
  value: number;
  min?: number;
  max?: number;
  size?: number;
  showLabel?: boolean;
}

export function getMoistureStatus(
  value: number,
  min: number,
  max: number,
): "ok" | "low" | "critical" {
  if (value >= min && value <= max) return "ok";
  if (value >= min * 0.65) return "low";
  return "critical";
}

export function getMoistureColor(status: "ok" | "low" | "critical") {
  switch (status) {
    case "ok":
      return {
        stroke: "oklch(0.72 0.19 148)",
        bg: "oklch(0.72 0.19 148 / 0.14)",
        text: "#4ec97a",
        glow: "oklch(0.72 0.19 148 / 0.35)",
      };
    case "low":
      return {
        stroke: "oklch(0.80 0.20 84)",
        bg: "oklch(0.80 0.20 84 / 0.14)",
        text: "#dbb045",
        glow: "oklch(0.80 0.20 84 / 0.35)",
      };
    case "critical":
      return {
        stroke: "oklch(0.62 0.22 24)",
        bg: "oklch(0.62 0.22 24 / 0.14)",
        text: "#e35e3e",
        glow: "oklch(0.62 0.22 24 / 0.35)",
      };
  }
}

export default function MoistureGauge({
  value,
  min = 40,
  max = 80,
  size = 80,
  showLabel = true,
}: MoistureGaugeProps) {
  const status = getMoistureStatus(value, min, max);
  const colors = getMoistureColor(status);
  const clamped = Math.min(100, Math.max(0, value));

  // SVG geometry — slightly thicker track, more prominent arc
  const padding = size * 0.08;
  const r = size / 2 - padding;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - clamped / 100);
  const strokeWidth = Math.max(4, size * 0.095);

  // Ideal range arc (shown as a subtle highlight on the track)
  const rangeStart = circumference * (1 - max / 100);
  const rangeLength = circumference * ((max - min) / 100);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <title>مقياس الرطوبة</title>

          {/* Shadow/glow filter */}
          <defs>
            <filter
              id={`glow-${size}`}
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
            >
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background track */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="oklch(0.28 0.025 158)"
            strokeWidth={strokeWidth}
          />

          {/* Ideal range highlight on track */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={colors.stroke}
            strokeOpacity={0.18}
            strokeWidth={strokeWidth}
            strokeDasharray={`${rangeLength} ${circumference - rangeLength}`}
            strokeDashoffset={rangeStart}
          />

          {/* Value arc */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={colors.stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            filter={status !== "ok" ? `url(#glow-${size})` : undefined}
            style={{
              transition:
                "stroke-dashoffset 0.7s cubic-bezier(0.4,0,0.2,1), stroke 0.3s ease",
            }}
          />
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-0">
          <span
            className="font-bold leading-none"
            style={{
              color: colors.text,
              fontSize: size * 0.22,
            }}
          >
            {Math.round(value)}
          </span>
          <span
            className="leading-none opacity-60"
            style={{
              color: colors.text,
              fontSize: size * 0.12,
            }}
          >
            %
          </span>
        </div>
      </div>

      {showLabel && (
        <span
          className="text-[11px] font-medium tracking-wide"
          style={{ color: colors.text }}
        >
          {status === "ok" ? "مثالي" : status === "low" ? "منخفض" : "حرج"}
        </span>
      )}
    </div>
  );
}
