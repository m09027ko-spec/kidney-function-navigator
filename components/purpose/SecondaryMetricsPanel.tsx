"use client";

// ============================================================
// SecondaryMetricsPanel — 参考指標をグリッド表示
// ============================================================

import { MetricCard } from "@/components/ui/MetricCard";

type MetricItem = {
  label: string;
  value: number | null;
  unit: string;
  note?: string;
};

type SecondaryMetricsPanelProps = {
  metrics: MetricItem[];
};

export function SecondaryMetricsPanel({ metrics }: SecondaryMetricsPanelProps) {
  const available = metrics.filter((m) => m.value != null);
  if (available.length === 0) return null;

  return (
    <div>
      <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
        参考指標
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {available.map((m, i) => (
          <MetricCard
            key={i}
            label={m.label}
            value={m.value}
            unit={m.unit}
            size="sm"
            note={m.note}
          />
        ))}
      </div>
    </div>
  );
}
