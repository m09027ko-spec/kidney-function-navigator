"use client";

// ============================================================
// 計算式・注意点画面
// ============================================================

import Link from "next/link";
import { PageLayout } from "@/components/ui/PageLayout";
import { PageTitle } from "@/components/ui/PageTitle";

const FORMULAS = [
  {
    id: "bsa",
    label: "BSA（体表面積）",
    formula: "BSA = √(身長cm × 体重kg / 3600)",
    method: "Mosteller式",
    unit: "m²",
    desc: "本アプリでは体表面積の計算にMosteller式を用います。",
  },
  {
    id: "egfr-std",
    label: "標準化eGFR（Crベース）",
    formula:
      "eGFR = 194 × Cr^(−1.094) × 年齢^(−0.287)  ※女性: × 0.739",
    method: "日本人CKD式（CKD-EPI日本人補正）",
    unit: "mL/min/1.73m²",
    desc: "CKD分類（G区分）の評価に使用します。薬物投与量の評価には個別化eGFRを使用してください。",
  },
  {
    id: "egfr-ind",
    label: "個別化eGFR",
    formula: "個別化eGFR = 標準化eGFR × BSA / 1.73",
    method: "体表面積補正の逆算",
    unit: "mL/min",
    desc: "一般的な腎排泄薬の投与設計では、体表面積補正を外した個別化eGFRを参照します。",
  },
  {
    id: "crcl",
    label: "CG式CrCl（Cockcroft–Gault）",
    formula:
      "CrCl = (140 − 年齢) × 体重kg / (72 × Scr)  ※女性: × 0.85",
    method: "Cockcroft–Gault式",
    unit: "mL/min",
    desc: "DOACの適応・減量・禁忌判定では、このCrClを優先して参照します。",
  },
  {
    id: "egfrcys-std",
    label: "標準化eGFRcys（CysCベース）",
    formula:
      "男性: (104 × CysC^(−1.019) × 0.996^年齢) − 8\n女性: (104 × CysC^(−1.019) × 0.996^年齢 × 0.929) − 8",
    method: "日本人シスタチンC式",
    unit: "mL/min/1.73m²",
    desc: "シスタチンCは筋肉量の影響を受けにくく、サルコペニア・フレイルでのCr系指標補完に有用です。",
  },
  {
    id: "egfrcys-ind",
    label: "個別化eGFRcys",
    formula: "個別化eGFRcys = 標準化eGFRcys × BSA / 1.73",
    method: "体表面積補正の逆算",
    unit: "mL/min",
    desc: "CysC補正済みの個別化指標です。",
  },
];

const PURPOSE_METRICS = [
  { purpose: "CKD評価", primary: "標準化eGFR", color: "bg-blue-100 text-blue-700" },
  { purpose: "一般薬", primary: "個別化eGFR", color: "bg-green-100 text-green-700" },
  {
    purpose: "DOAC / 抗凝固",
    primary: "CG式CrCl",
    color: "bg-orange-100 text-orange-700",
  },
  {
    purpose: "特殊条件",
    primary: "警告優先（単一指標なし）",
    color: "bg-red-100 text-red-700",
  },
];

export default function FormulaPage() {
  return (
    <PageLayout>
      <PageTitle
        title="計算式・注意点"
        subtitle="本アプリで採用している計算式と使い分けを説明します"
      />

      {/* 用途別主指標一覧 */}
      <section className="mb-8">
        <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">
          用途別の主指標
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PURPOSE_METRICS.map((row) => (
            <div
              key={row.purpose}
              className="rounded-xl border border-gray-200 bg-white p-4 flex items-center justify-between"
            >
              <span className="font-semibold text-gray-800 text-sm">{row.purpose}</span>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${row.color}`}>
                {row.primary}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 計算式一覧 */}
      <section className="mb-8">
        <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">
          使用計算式
        </h2>
        <div className="space-y-4">
          {FORMULAS.map((f) => (
            <div
              key={f.id}
              className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="font-semibold text-gray-800 text-sm">{f.label}</span>
                <span className="text-xs text-gray-400 whitespace-nowrap">{f.unit}</span>
              </div>
              <pre className="text-xs text-gray-700 bg-gray-50 rounded-lg p-3 whitespace-pre-wrap font-mono mb-2">
                {f.formula}
              </pre>
              <div className="text-xs text-gray-400 mb-1">式: {f.method}</div>
              <div className="text-sm text-gray-600">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 注意事項 */}
      <section className="mb-8">
        <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">
          注意事項
        </h2>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-orange-500 font-bold mt-0.5">!</span>
            eGFRとCrClは式が異なるため、同一患者でも値が異なります。用途ごとにどちらを参照するか誤らないようにしてください。
          </li>
          <li className="flex items-start gap-2">
            <span className="text-orange-500 font-bold mt-0.5">!</span>
            推算式はすべて定常状態のCrを前提としています。AKI（急性腎障害）では信頼性が著しく低下します。
          </li>
          <li className="flex items-start gap-2">
            <span className="text-orange-500 font-bold mt-0.5">!</span>
            サルコペニア・フレイルではCrが低く維持されるため、CrベースのeGFR・CrClが実際の腎機能より高く出る可能性があります。シスタチンCが補完に有用です。
          </li>
          <li className="flex items-start gap-2">
            <span className="text-orange-500 font-bold mt-0.5">!</span>
            浮腫・腹水では体重が過大となり、CG式が過大評価となる場合があります。
          </li>
          <li className="flex items-start gap-2">
            <span className="text-orange-500 font-bold mt-0.5">!</span>
            日本人成人向け式を使用しており、小児・非日本人への適用には注意が必要です。
          </li>
        </ul>
      </section>

      {/* 免責 */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-xs text-gray-400">
        <strong className="text-gray-600">免責事項:</strong>{" "}
        本アプリは医療専門職の臨床判断を補助する目的で提供されています。計算結果は参考値であり、診断・治療の最終判断は担当医・薬剤師が責任を持って行ってください。薬剤投与量の最終確認は各薬剤の最新添付文書を参照してください。
      </div>

      <div className="mt-6 flex justify-center">
        <Link href="/" className="text-blue-600 hover:underline text-sm">
          ← ホームへ戻る
        </Link>
      </div>
    </PageLayout>
  );
}
