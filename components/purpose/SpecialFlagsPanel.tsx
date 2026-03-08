"use client";

// ============================================================
// SpecialFlagsPanel — 特殊条件フラグ一覧
// ============================================================

import type { PatientInput } from "@/lib/types";

type SpecialFlagsPanelProps = {
  input: PatientInput;
};

const FLAG_DEFS: {
  key: keyof PatientInput;
  label: string;
  desc: string;
  level: "danger" | "warning";
}[] = [
  { key: "akiFlag", label: "AKI疑い", desc: "急性腎障害が疑われる", level: "danger" },
  { key: "dialysisFlag", label: "透析中", desc: "血液透析・腹膜透析中", level: "danger" },
  {
    key: "frailtyFlag",
    label: "高度サルコペニア / フレイル",
    desc: "著明な筋肉量低下あり",
    level: "warning",
  },
  {
    key: "amputationFlag",
    label: "四肢切断",
    desc: "体重・筋肉量の乖離あり",
    level: "warning",
  },
  {
    key: "edemaFlag",
    label: "浮腫 / 腹水",
    desc: "体重増加による影響に注意",
    level: "warning",
  },
  {
    key: "cancerFlag",
    label: "がんあり",
    desc: "栄養障害・筋肉量低下のリスク",
    level: "warning",
  },
];

export function SpecialFlagsPanel({ input }: SpecialFlagsPanelProps) {
  const activeFlags = FLAG_DEFS.filter(
    (f) => input[f.key] === true
  );

  if (activeFlags.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-500">
        特殊条件フラグなし
      </div>
    );
  }

  return (
    <div>
      <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
        設定中の特殊条件
      </div>
      <div className="flex flex-wrap gap-2">
        {activeFlags.map((f) => (
          <span
            key={String(f.key)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
              f.level === "danger"
                ? "bg-red-100 text-red-700 border border-red-300"
                : "bg-orange-100 text-orange-700 border border-orange-300"
            }`}
          >
            {f.label}
          </span>
        ))}
      </div>
    </div>
  );
}
