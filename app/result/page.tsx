"use client";

// ============================================================
// 結果サマリー画面
// ============================================================

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PageLayout } from "@/components/ui/PageLayout";
import { PageTitle } from "@/components/ui/PageTitle";
import { MetricCard } from "@/components/ui/MetricCard";
import { WarningBanner } from "@/components/ui/WarningBanner";
import { useAppContext } from "@/lib/context";
import { getGStage } from "@/lib/calculations";

const PURPOSE_LINKS = [
  {
    href: "/result/ckd",
    label: "CKD評価を見る",
    desc: "標準化eGFR・G区分",
    color: "border-blue-400 text-blue-700 hover:bg-blue-50",
  },
  {
    href: "/result/general",
    label: "一般薬の投与設計",
    desc: "個別化eGFR主体",
    color: "border-green-400 text-green-700 hover:bg-green-50",
  },
  {
    href: "/result/doac",
    label: "DOAC / 抗凝固",
    desc: "CG式CrCl最優先",
    color: "border-orange-400 text-orange-700 hover:bg-orange-50",
  },
  {
    href: "/result/special",
    label: "特殊条件を確認",
    desc: "AKI・透析・サルコペニアなど",
    color: "border-red-400 text-red-700 hover:bg-red-50",
  },
];

export default function ResultPage() {
  const router = useRouter();
  const { state } = useAppContext();
  const result = state.assessmentResult;

  useEffect(() => {
    if (!result) {
      router.replace("/input");
    }
  }, [result, router]);

  if (!result) return null;

  const { input, metrics, globalWarnings } = result;

  const gStage =
    metrics.egfrStandardized != null
      ? getGStage(metrics.egfrStandardized)
      : null;

  return (
    <PageLayout>
      {/* 患者サマリー */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 mb-6 shadow-sm">
        <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
          患者情報
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-700">
          <span>
            <span className="text-gray-400">年齢:</span> {input.age}歳
          </span>
          <span>
            <span className="text-gray-400">性別:</span>{" "}
            {input.sex === "male" ? "男性" : "女性"}
          </span>
          <span>
            <span className="text-gray-400">身長:</span> {input.heightCm} cm
          </span>
          <span>
            <span className="text-gray-400">体重:</span> {input.weightKg} kg
          </span>
          <span>
            <span className="text-gray-400">Cr:</span> {input.serumCreatinine} mg/dL
          </span>
          {input.cystatinC != null && (
            <span>
              <span className="text-gray-400">CysC:</span> {input.cystatinC} mg/L
            </span>
          )}
          {gStage && (
            <span className="font-semibold text-blue-700">
              CKD G区分: {gStage}
            </span>
          )}
        </div>
      </div>

      <PageTitle
        title="計算結果サマリー"
        subtitle="全指標の一覧です。下の用途別ボタンで詳細を確認してください"
      />

      {/* グローバル警告 */}
      {globalWarnings.length > 0 && (
        <div className="mb-6">
          <WarningBanner messages={globalWarnings} level="warning" />
        </div>
      )}

      {/* 主要指標カード */}
      <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="標準化eGFR"
          value={metrics.egfrStandardized}
          unit="mL/min/1.73m²"
          size="md"
          isPrimary={false}
          note="CKD評価に使用"
        />
        <MetricCard
          label="個別化eGFR"
          value={metrics.egfrIndividualized}
          unit="mL/min"
          size="md"
          isPrimary={false}
          note="一般薬投与設計に使用"
        />
        <MetricCard
          label="CG式CrCl"
          value={metrics.crclCockcroftGault}
          unit="mL/min"
          size="md"
          isPrimary={false}
          note="DOAC判定に使用"
        />
        {metrics.egfrCysIndividualized != null && (
          <MetricCard
            label="個別化eGFRcys"
            value={metrics.egfrCysIndividualized}
            unit="mL/min"
            size="md"
            isPrimary={false}
            note="CysC補正値"
          />
        )}
        {metrics.egfrCys != null && (
          <MetricCard
            label="標準化eGFRcys"
            value={metrics.egfrCys}
            unit="mL/min/1.73m²"
            size="md"
            isPrimary={false}
            note="CysC補正・標準化"
          />
        )}
        <MetricCard
          label="BSA"
          value={metrics.bsa}
          unit="m²"
          size="sm"
          note="Mosteller式"
        />
      </div>

      {/* 用途別遷移ボタン */}
      <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">
        用途別の詳細を確認
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
        {PURPOSE_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-xl border-2 bg-white px-5 py-4 transition-colors ${link.color}`}
          >
            <div className="font-semibold text-sm">{link.label}</div>
            <div className="text-xs text-gray-400 mt-0.5">{link.desc}</div>
          </Link>
        ))}
      </div>

      {/* リンク */}
      <div className="flex justify-between text-sm">
        <Link href="/input" className="text-blue-600 hover:underline">
          ← 入力に戻る
        </Link>
        <Link href="/formula" className="text-gray-400 hover:underline">
          計算式・注意点 →
        </Link>
      </div>
    </PageLayout>
  );
}
