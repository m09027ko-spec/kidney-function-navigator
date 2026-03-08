"use client";

// ============================================================
// ホーム画面
// ============================================================

import Link from "next/link";
import { PageLayout } from "@/components/ui/PageLayout";

const PURPOSE_CARDS = [
  {
    id: "ckd",
    label: "CKD評価",
    primaryMetric: "標準化eGFR",
    desc: "CKD分類・G区分の評価に",
    href: "/result/ckd",
    color: "border-blue-300 hover:border-blue-500 hover:bg-blue-50",
    badge: "bg-blue-100 text-blue-700",
  },
  {
    id: "general",
    label: "一般薬",
    primaryMetric: "個別化eGFR",
    desc: "腎排泄薬の投与設計に",
    href: "/result/general",
    color: "border-green-300 hover:border-green-500 hover:bg-green-50",
    badge: "bg-green-100 text-green-700",
  },
  {
    id: "doac",
    label: "DOAC / 抗凝固",
    primaryMetric: "CG式CrCl",
    desc: "DOAC減量・禁忌判定に",
    href: "/result/doac",
    color: "border-orange-300 hover:border-orange-500 hover:bg-orange-50",
    badge: "bg-orange-100 text-orange-700",
  },
  {
    id: "special",
    label: "特殊条件",
    primaryMetric: "警告優先",
    desc: "AKI・透析・サルコペニアなど",
    href: "/result/special",
    color: "border-red-300 hover:border-red-500 hover:bg-red-50",
    badge: "bg-red-100 text-red-700",
  },
];

export default function HomePage() {
  return (
    <PageLayout>
      {/* ヒーローセクション */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
          腎機能指標ナビ
        </h1>
        <p className="text-gray-500 text-base max-w-xl mx-auto">
          患者の腎機能を複数の指標で算出し、
          <br />
          <strong>用途ごとに参照すべき指標</strong>を明確に表示する臨床補助ツールです。
        </p>
      </div>

      {/* アクションボタン */}
      <div className="flex flex-col sm:flex-row gap-3 mb-10 justify-center">
        <Link
          href="/input"
          className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-8 py-3 text-white font-semibold text-base shadow hover:bg-blue-700 transition-colors"
        >
          新規計算
        </Link>
        <Link
          href="/purpose"
          className="inline-flex items-center justify-center rounded-xl border-2 border-blue-600 px-8 py-3 text-blue-600 font-semibold text-base hover:bg-blue-50 transition-colors"
        >
          用途から見る
        </Link>
      </div>

      {/* 用途カード */}
      <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">
        用途カテゴリ
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
        {PURPOSE_CARDS.map((card) => (
          <Link
            key={card.id}
            href="/input"
            className={`rounded-xl border-2 bg-white p-5 transition-colors cursor-pointer ${card.color}`}
          >
            <div className="flex items-start justify-between mb-2">
              <span className="text-lg font-bold text-gray-800">{card.label}</span>
              <span
                className={`text-xs font-semibold rounded-full px-2 py-0.5 ${card.badge}`}
              >
                {card.primaryMetric}
              </span>
            </div>
            <p className="text-sm text-gray-500">{card.desc}</p>
          </Link>
        ))}
      </div>

      {/* 計算式リンク */}
      <div className="flex justify-center mb-8">
        <Link
          href="/formula"
          className="text-sm text-blue-600 hover:underline"
        >
          採用計算式・注意点を確認する →
        </Link>
      </div>

      {/* 免責 */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-xs text-gray-400 text-center">
        本アプリは医療専門職の臨床判断を補助する目的で提供されています。
        計算結果は参考値であり、最終的な判断は担当医・薬剤師が行ってください。
        薬剤投与量の最終確認は必ず各薬剤の添付文書を参照してください。
      </div>
    </PageLayout>
  );
}
