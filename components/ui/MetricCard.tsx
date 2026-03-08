"use client";

// ============================================================
// MetricCard — 指標値を1枚のカードで表示
// ============================================================

type MetricCardProps = {
  label: string;
  value: number | null;
  unit: string;
  size?: "sm" | "md" | "lg";
  isPrimary?: boolean;
  note?: string;
};

export function MetricCard({
  label,
  value,
  unit,
  size = "md",
  isPrimary = false,
  note,
}: MetricCardProps) {
  const textSize = {
    sm: "text-2xl",
    md: "text-3xl",
    lg: "text-5xl",
  }[size];

  const borderColor = isPrimary
    ? "border-blue-500 bg-blue-50"
    : "border-gray-200 bg-white";

  return (
    <div
      className={`rounded-xl border-2 ${borderColor} p-4 shadow-sm`}
    >
      <div className="text-sm font-medium text-gray-500 mb-1">{label}</div>
      {value != null ? (
        <div className="flex items-baseline gap-1">
          <span className={`${textSize} font-bold text-gray-900`}>
            {value.toFixed(1)}
          </span>
          <span className="text-sm text-gray-500">{unit}</span>
        </div>
      ) : (
        <div className="text-gray-400 text-lg">—</div>
      )}
      {note && <div className="text-xs text-gray-400 mt-1">{note}</div>}
    </div>
  );
}
