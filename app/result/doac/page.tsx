"use client";

// ============================================================
// DOAC/抗凝固画面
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
import { WarningBanner } from "@/components/ui/WarningBanner";
import { useAppContext } from "@/lib/context";

export default function DOACPage() {
  const router = useRouter();
  const { state } = useAppContext();
  const result = state.assessmentResult;

  useEffect(() => {
    if (!result) router.replace("/input");
  }, [result, router]);

  if (!result) return null;

  const { input, metrics, globalWarnings, interpretations } = result;
  const interp = interpretations.doac;
  const crcl = metrics.crclCockcroftGault;

  // DOAC固有の警告
  const doacWarnings: string[] = [];
  if (crcl != null) {
    if (crcl < 30) {
      doacWarnings.push(
        `CrCl ${crcl.toFixed(1)} mL/min — ほとんどのDOACが禁忌または使用制限域です。直ちに専門医に確認してください。`
      );
    } else if (crcl < 50) {
      doacWarnings.push(
        `CrCl ${crcl.toFixed(1)} mL/min — 減量が必要なDOACが存在します。薬剤ごとの添付文書を確認してください。`
      );
    }
  }

  return (
    <PageLayout>
      <PageTitle
        title="DOAC / 抗凝固"
        subtitle="DOACの判定にはCG式CrClを優先して参照してください"
      />

      <div className="space-y-6">
        {/* 最上部に強い警告バナー */}
        <div className="rounded-xl border-2 border-orange-400 bg-orange-50 p-4">
          <div className="text-sm font-bold text-orange-800">
            ⚠️ DOAC・抗凝固薬の判定ではCockcroft–Gault式CrClを優先してください
          </div>
          <div className="text-xs text-orange-700 mt-1">
            eGFRではなく、CrClが添付文書の判定基準として用いられています。
          </div>
        </div>

        {doacWarnings.length > 0 && (
          <WarningBanner messages={doacWarnings} level="danger" />
        )}

        <SpecialFlagsPanel input={input} />

        {/* 主指標: CG式CrCl を最大強調 */}
        <PrimaryMetricPanel
          label="CG式CrCl (Cockcroft–Gault)"
          value={crcl}
          unit="mL/min"
          description="DOACの適応・減量基準・禁忌はこの値で判断します。eGFRとの差異に注意してください。"
        />

        {/* 参考指標 */}
        <SecondaryMetricsPanel
          metrics={[
            {
              label: "個別化eGFR",
              value: metrics.egfrIndividualized,
              unit: "mL/min",
              note: "一般薬用（参考）",
            },
            {
              label: "標準化eGFR",
              value: metrics.egfrStandardized,
              unit: "mL/min/1.73m²",
              note: "CKD分類用（参考）",
            },
            {
              label: "個別化eGFRcys",
              value: metrics.egfrCysIndividualized,
              unit: "mL/min",
              note: "CysC補正・参考",
            },
          ]}
        />

        {/* DOAC別閾値早見表 */}
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
            主なDOAC CrCl閾値（参考）
          </div>
          <div className="overflow-x-auto">
            <table className="text-xs w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="py-2 text-left text-gray-500 font-normal">薬剤</th>
                  <th className="py-2 text-center text-gray-500 font-normal">禁忌</th>
                  <th className="py-2 text-center text-gray-500 font-normal">減量検討</th>
                  <th className="py-2 text-center text-gray-500 font-normal">通常</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {[
                  {
                    drug: "ダビガトラン",
                    contraindicated: "<30",
                    reduce: "30–50（条件あり）",
                    normal: "≥50",
                  },
                  {
                    drug: "リバーロキサバン",
                    contraindicated: "<15",
                    reduce: "15–49",
                    normal: "≥50",
                  },
                  {
                    drug: "アピキサバン",
                    contraindicated: "<25",
                    reduce: "複合基準",
                    normal: "条件参照",
                  },
                  {
                    drug: "エドキサバン",
                    contraindicated: "<15",
                    reduce: "15–50",
                    normal: "≥51",
                  },
                ].map((row) => (
                  <tr key={row.drug}>
                    <td className="py-2 font-medium text-gray-800">{row.drug}</td>
                    <td className="py-2 text-center text-red-600 font-semibold">
                      {row.contraindicated}
                    </td>
                    <td className="py-2 text-center text-orange-600">
                      {row.reduce}
                    </td>
                    <td className="py-2 text-center text-green-600">
                      {row.normal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            ※ 上記は概略です。必ず各薬剤の最新添付文書・ガイドラインで確認してください。
          </p>
        </div>

        {/* 解釈 */}
        <ClinicalSummaryPanel
          interpretation={interp}
          globalWarnings={globalWarnings}
        />

        {/* ナビゲーション */}
        <div className="flex justify-between text-sm pt-2">
          <Link href="/result/general" className="text-blue-600 hover:underline">
            ← 一般薬
          </Link>
          <Link href="/result/special" className="text-gray-400 hover:underline">
            特殊条件 →
          </Link>
        </div>
      </div>
    </PageLayout>
  );
}
