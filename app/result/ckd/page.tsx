"use client";

// ============================================================
// CKD評価画面
// ============================================================

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PageLayout } from "@/components/ui/PageLayout";
import { PageTitle } from "@/components/ui/PageTitle";
import { PrimaryMetricPanel } from "@/components/purpose/PrimaryMetricPanel";
import { SecondaryMetricsPanel } from "@/components/purpose/SecondaryMetricsPanel";
import { ClinicalSummaryPanel } from "@/components/purpose/ClinicalSummaryPanel";
import { SpecialFlagsPanel } from "@/components/purpose/SpecialFlagsPanel";
import { useAppContext } from "@/lib/context";
import { getGStage } from "@/lib/calculations";

export default function CKDPage() {
  const router = useRouter();
  const { state } = useAppContext();
  const result = state.assessmentResult;

  useEffect(() => {
    if (!result) router.replace("/input");
  }, [result, router]);

  if (!result) return null;

  const { input, metrics, globalWarnings, interpretations } = result;
  const interp = interpretations.ckd;
  const gStage =
    metrics.egfrStandardized != null
      ? getGStage(metrics.egfrStandardized)
      : null;

  return (
    <PageLayout>
      <PageTitle
        title="CKD評価"
        subtitle="CKD分類（G区分）は標準化eGFRで評価します"
      />

      <div className="space-y-6">
        {/* 特殊フラグ */}
        <SpecialFlagsPanel input={input} />

        {/* 主指標 */}
        <PrimaryMetricPanel
          label="標準化eGFR (mL/min/1.73m²)"
          value={metrics.egfrStandardized}
          unit="mL/min/1.73m²"
          description={
            gStage
              ? `CKD G区分: ${gStage} — 薬物投与量の評価には「一般薬」または「DOAC」ページを参照してください。`
              : undefined
          }
        />

        {/* G区分表 */}
        {gStage && metrics.egfrStandardized != null && (
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
              CKD G区分
            </div>
            <div className="grid grid-cols-6 gap-1 text-center text-xs">
              {(["G1", "G2", "G3a", "G3b", "G4", "G5"] as const).map((g) => (
                <div
                  key={g}
                  className={`rounded-lg py-2 px-1 font-semibold ${
                    g === gStage
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  <div>{g}</div>
                  <div className="font-normal text-[10px] mt-0.5">
                    {g === "G1" && "≥90"}
                    {g === "G2" && "60–89"}
                    {g === "G3a" && "45–59"}
                    {g === "G3b" && "30–44"}
                    {g === "G4" && "15–29"}
                    {g === "G5" && "<15"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 参考指標 */}
        <SecondaryMetricsPanel
          metrics={[
            {
              label: "個別化eGFR",
              value: metrics.egfrIndividualized,
              unit: "mL/min",
              note: "体格補正なし（薬物投与設計に使用）",
            },
            {
              label: "CG式CrCl",
              value: metrics.crclCockcroftGault,
              unit: "mL/min",
              note: "参考値",
            },
            {
              label: "個別化eGFRcys",
              value: metrics.egfrCysIndividualized,
              unit: "mL/min",
              note: "CysC補正・参考",
            },
          ]}
        />

        {/* 解釈 */}
        <ClinicalSummaryPanel
          interpretation={interp}
          globalWarnings={globalWarnings}
        />

        {/* ナビゲーション */}
        <div className="flex justify-between text-sm pt-2">
          <Link href="/result" className="text-blue-600 hover:underline">
            ← サマリーへ
          </Link>
          <Link href="/result/general" className="text-gray-400 hover:underline">
            一般薬を見る →
          </Link>
        </div>
      </div>
    </PageLayout>
  );
}
