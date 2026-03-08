"use client";

// ============================================================
// 特殊条件画面
// ============================================================

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PageLayout } from "@/components/ui/PageLayout";
import { PageTitle } from "@/components/ui/PageTitle";
import { MetricCard } from "@/components/ui/MetricCard";
import { ClinicalSummaryPanel } from "@/components/purpose/ClinicalSummaryPanel";
import { SpecialFlagsPanel } from "@/components/purpose/SpecialFlagsPanel";
import { useAppContext } from "@/lib/context";

export default function SpecialCasePage() {
  const router = useRouter();
  const { state } = useAppContext();
  const result = state.assessmentResult;

  useEffect(() => {
    if (!result) router.replace("/input");
  }, [result, router]);

  if (!result) return null;

  const { input, metrics, globalWarnings, interpretations } = result;
  const interp = interpretations.special;

  const hasSpecialFlag =
    input.akiFlag ||
    input.dialysisFlag ||
    input.frailtyFlag ||
    input.amputationFlag ||
    input.edemaFlag ||
    input.cancerFlag;

  const proposals = [
    hasSpecialFlag && input.cystatinC == null
      ? "シスタチンCの追加測定を検討してください（Crベース指標の補完）"
      : null,
    hasSpecialFlag
      ? "最も保守的な（低い）指標値を参考にして投与量を決定することを検討してください"
      : null,
    input.akiFlag || input.dialysisFlag
      ? "腎臓内科・専門科へのコンサルトを検討してください"
      : null,
    input.frailtyFlag && input.cystatinC != null
      ? "CysC系指標と Cr系指標の乖離が大きい場合は CysC を優先してください"
      : null,
  ].filter(Boolean) as string[];

  return (
    <PageLayout>
      <PageTitle
        title="特殊条件の確認"
        subtitle="推算式の解釈が危うい症例では、数値より警告を優先してください"
      />

      <div className="space-y-6">
        {/* 設定中フラグ */}
        <SpecialFlagsPanel input={input} />

        {/* 指標比較 */}
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
            指標比較
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <MetricCard
              label="個別化eGFR"
              value={metrics.egfrIndividualized}
              unit="mL/min"
              size="sm"
              note="Crベース"
            />
            <MetricCard
              label="CG式CrCl"
              value={metrics.crclCockcroftGault}
              unit="mL/min"
              size="sm"
              note="Crベース"
            />
            <MetricCard
              label="個別化eGFRcys"
              value={metrics.egfrCysIndividualized}
              unit="mL/min"
              size="sm"
              note="CysC補正"
            />
            <MetricCard
              label="標準化eGFR"
              value={metrics.egfrStandardized}
              unit="mL/min/1.73m²"
              size="sm"
              note="Crベース・標準化"
            />
            {metrics.egfrCys != null && (
              <MetricCard
                label="標準化eGFRcys"
                value={metrics.egfrCys}
                unit="mL/min/1.73m²"
                size="sm"
                note="CysC補正・標準化"
              />
            )}
          </div>
        </div>

        {/* 解釈・警告 */}
        <ClinicalSummaryPanel
          interpretation={interp}
          globalWarnings={globalWarnings}
        />

        {/* 実務上の提案 */}
        {proposals.length > 0 && (
          <div className="rounded-xl border-2 border-blue-200 bg-blue-50 p-4">
            <div className="text-xs font-bold uppercase tracking-widest text-blue-500 mb-3">
              実務上の提案
            </div>
            <ul className="space-y-2">
              {proposals.map((p, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-blue-900">
                  <span className="mt-0.5 text-blue-500 font-bold">→</span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ナビゲーション */}
        <div className="flex justify-between text-sm pt-2">
          <Link href="/result/doac" className="text-blue-600 hover:underline">
            ← DOAC/抗凝固
          </Link>
          <Link href="/result" className="text-gray-400 hover:underline">
            サマリーへ →
          </Link>
        </div>
      </div>
    </PageLayout>
  );
}
