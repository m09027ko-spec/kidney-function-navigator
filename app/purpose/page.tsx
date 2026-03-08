"use client";

// ============================================================
// 用途選択画面
// ============================================================

import { useRouter } from "next/navigation";
import { PageLayout } from "@/components/ui/PageLayout";
import { PageTitle } from "@/components/ui/PageTitle";
import { useAppContext } from "@/lib/context";
import type { Purpose } from "@/lib/types";

const PURPOSE_CARDS: {
  id: Purpose;
  label: string;
  primaryMetric: string;
  desc: string;
  color: string;
  textColor: string;
  borderColor: string;
}[] = [
  {
    id: "ckd",
    label: "CKD評価",
    primaryMetric: "標準化eGFR",
    desc: "CKD診断・G区分の評価に使用します。薬物投与量の評価とは用途が異なります。",
    color: "bg-blue-50",
    textColor: "text-blue-700",
    borderColor: "border-blue-300 hover:border-blue-500",
  },
  {
    id: "general",
    label: "一般薬",
    primaryMetric: "個別化eGFR",
    desc: "腎排泄薬の投与設計では体表面積補正を外した個別化eGFRを基本とします。",
    color: "bg-green-50",
    textColor: "text-green-700",
    borderColor: "border-green-300 hover:border-green-500",
  },
  {
    id: "doac",
    label: "DOAC / 抗凝固",
    primaryMetric: "CG式CrCl",
    desc: "DOACの適応・減量・禁忌判定にはCockcroft–Gault式CrClを優先して参照します。",
    color: "bg-orange-50",
    textColor: "text-orange-700",
    borderColor: "border-orange-300 hover:border-orange-500",
  },
  {
    id: "special",
    label: "特殊条件",
    primaryMetric: "警告優先",
    desc: "AKI・透析・サルコペニア・四肢切断・浮腫などでは推算式の解釈に注意が必要です。",
    color: "bg-red-50",
    textColor: "text-red-700",
    borderColor: "border-red-300 hover:border-red-500",
  },
];

export default function PurposePage() {
  const router = useRouter();
  const { dispatch } = useAppContext();

  const handleSelect = (purpose: Purpose) => {
    dispatch({ type: "SET_PURPOSE", payload: purpose });
    router.push("/input");
  };

  return (
    <PageLayout>
      <PageTitle
        title="用途を選択"
        subtitle="確認したい用途を選ぶと、入力画面へ進みます"
      />

      <div className="grid grid-cols-1 gap-4">
        {PURPOSE_CARDS.map((card) => (
          <button
            key={card.id}
            onClick={() => handleSelect(card.id)}
            className={`text-left rounded-xl border-2 ${card.borderColor} ${card.color} p-5 transition-all shadow-sm hover:shadow-md`}
          >
            <div className="flex items-start justify-between mb-2">
              <span className="text-lg font-bold text-gray-800">{card.label}</span>
              <span
                className={`text-xs font-semibold rounded-full px-3 py-1 border ${card.borderColor} ${card.textColor} bg-white`}
              >
                主に見る: {card.primaryMetric}
              </span>
            </div>
            <p className="text-sm text-gray-600">{card.desc}</p>
          </button>
        ))}
      </div>
    </PageLayout>
  );
}
