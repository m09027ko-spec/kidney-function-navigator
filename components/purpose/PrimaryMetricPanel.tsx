"use client";

// ============================================================
// PrimaryMetricPanel — 主指標を大きく強調表示するパネル
// ============================================================

type PrimaryMetricPanelProps = {
  label: string;
  value: number | null;
  unit: string;
  description?: string;
  warningMessage?: string;
};

export function PrimaryMetricPanel({
  label,
  value,
  unit,
  description,
  warningMessage,
}: PrimaryMetricPanelProps) {
  return (
    <div className="rounded-xl border-2 border-blue-500 bg-blue-50 p-6 shadow-md">
      <div className="text-xs font-bold uppercase tracking-widest text-blue-500 mb-2">
        主指標
      </div>
      <div className="text-base font-semibold text-gray-700 mb-1">{label}</div>
      {value != null ? (
        <div className="flex items-baseline gap-2">
          <span className="text-6xl font-extrabold text-blue-700">
            {value.toFixed(1)}
          </span>
          <span className="text-lg text-blue-500 font-medium">{unit}</span>
        </div>
      ) : (
        <div className="text-gray-400 text-2xl">— 未計算</div>
      )}
      {description && (
        <p className="text-sm text-gray-600 mt-3">{description}</p>
      )}
      {warningMessage && (
        <div className="mt-3 rounded-lg bg-orange-50 border border-orange-300 text-orange-800 text-sm p-3">
          {warningMessage}
        </div>
      )}
    </div>
  );
}
