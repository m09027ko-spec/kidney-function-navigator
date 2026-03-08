"use client";

// ============================================================
// 一般薬画面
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

export default function GeneralDrugPage() {
  const router = useRouter();
  const { state } = useAppContext();
  const result = state.assessmentResult;

  useEffect(() => {
    if (!result) router.replace("/input");
  }, [result, router]);

  if (!result) return null;

  const { input, metrics, globalWarnings, interpretations } = result;
  const interp = interpretations.general;

  return (
    <PageLayout>
      <PageTitle
        title="一般薬の投与設計"
        subtitle="腎排泄薬では個別化eGFRを基本として参照します"
      />

      <div className="space-y-6">
        <SpecialFlagsPanel input={input} />

        {/* 主指標 */}
        <PrimaryMetricPanel
          label="個別化eGFR (mL/min)"
          value={metrics.egfrIndividualized}
          unit="mL/min"
          description="体表面積補正を外した個別化eGFRが、実際の薬物クリアランス推算に適しています。"
        />

        {/* 参考指標 */}
        <SecondaryMetricsPanel
          metrics={[
            {
              label: "標準化eGFR",
              value: metrics.egfrStandardized,
              unit: "mL/min/1.73m²",
              note: "CKD分類用",
            },
            {
              label: "CG式CrCl",
              value: metrics.crclCockcroftGault,
              unit: "mL/min",
              note: "一部薬剤の基準",
            },
            {
              label: "標準化eGFRcys",
              value: metrics.egfrCys,
              unit: "mL/min/1.73m²",
              note: "CysC補正・参考",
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
          <Link href="/result/ckd" className="text-blue-600 hover:underline">
            ← CKD評価
          </Link>
          <Link href="/result/doac" className="text-gray-400 hover:underline">
            DOAC/抗凝固 →
          </Link>
        </div>
      </div>
    </PageLayout>
  );
}
