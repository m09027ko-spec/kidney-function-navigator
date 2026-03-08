// ============================================================
// 腎機能指標ナビ — 警告・解釈ロジック
// ============================================================

import type {
  PatientInput,
  CalculatedMetrics,
  Interpretation,
  AssessmentResult,
} from "./types";
import { calculateAllMetrics, getGStage, normalizeInput } from "./calculations";

// ---- グローバル警告 ----------------------------------------

export function buildGlobalWarnings(
  input: PatientInput,
  metrics: CalculatedMetrics
): string[] {
  const warnings: string[] = [];

  // 特殊条件フラグ
  if (input.akiFlag) {
    warnings.push("【AKI疑い】急性腎障害が疑われます。推算式の信頼性が低下します。");
  }
  if (input.dialysisFlag) {
    warnings.push("【透析中】推算式は適用外です。透析科専門医と連携してください。");
  }
  if (input.frailtyFlag) {
    warnings.push(
      "【サルコペニア/フレイル】筋肉量低下によりCrベースの推算式が腎機能を過大評価する可能性があります。"
    );
  }
  if (input.amputationFlag) {
    warnings.push(
      "【四肢切断】実際の体重・筋肉量との乖離に注意が必要です。"
    );
  }
  if (input.edemaFlag) {
    warnings.push(
      "【浮腫/腹水】体重増加による影響でCG式が過大評価する可能性があります。"
    );
  }
  if (input.cancerFlag) {
    warnings.push("【がんあり】栄養状態・筋肉量の低下に注意してください。");
  }

  // 数値乖離警告（20%以上）
  const { egfrIndividualized, crclCockcroftGault, egfrCysIndividualized } =
    metrics;

  if (egfrIndividualized != null && crclCockcroftGault != null) {
    const diff =
      Math.abs(egfrIndividualized - crclCockcroftGault) /
      Math.max(egfrIndividualized, crclCockcroftGault);
    if (diff >= 0.2) {
      warnings.push(
        `【乖離注意】個別化eGFR (${egfrIndividualized.toFixed(1)}) と CG式CrCl (${crclCockcroftGault.toFixed(1)}) の差が20%以上あります。`
      );
    }
  }

  if (egfrIndividualized != null && egfrCysIndividualized != null) {
    const diff =
      Math.abs(egfrIndividualized - egfrCysIndividualized) /
      Math.max(egfrIndividualized, egfrCysIndividualized);
    if (diff >= 0.2) {
      warnings.push(
        `【乖離注意】個別化eGFR (${egfrIndividualized.toFixed(1)}) と 個別化eGFRcys (${egfrCysIndividualized.toFixed(1)}) の差が20%以上あります。`
      );
    }
  }

  return warnings;
}

// ---- CKD評価 解釈 -----------------------------------------

export function buildCKDInterpretation(
  input: PatientInput,
  metrics: CalculatedMetrics
): Interpretation {
  const warnings: string[] = [];
  const summary: string[] = [];
  const notes: string[] = [];

  const gStage =
    metrics.egfrStandardized != null
      ? getGStage(metrics.egfrStandardized)
      : null;

  summary.push("CKD分類（G区分）は標準化eGFRで評価します。");
  if (gStage) {
    summary.push(`現在のG区分: ${gStage}（標準化eGFR: ${metrics.egfrStandardized?.toFixed(1)} mL/min/1.73m²）`);
  }
  summary.push("薬物投与量の評価には別途「一般薬」または「DOAC」を参照してください。");

  if (input.akiFlag) {
    warnings.push("AKI疑いでは標準化eGFRによるCKD評価は困難です。");
  }
  if (input.dialysisFlag) {
    warnings.push("透析中はG区分の評価が不可能です（G5D相当）。");
  }

  notes.push("CKD診断には蛋白尿などの腎障害マーカーも必要です（eGFRのみでは不十分）。");
  notes.push("eGFR < 60 が3ヶ月以上持続することがCKD診断の条件の一つです。");

  return {
    primaryMetric: "egfrStandardized",
    summary,
    warnings,
    notes,
  };
}

// ---- 一般薬 解釈 ------------------------------------------

export function buildGeneralDrugInterpretation(
  input: PatientInput,
  metrics: CalculatedMetrics
): Interpretation {
  const warnings: string[] = [];
  const summary: string[] = [];
  const notes: string[] = [];

  summary.push(
    "腎排泄薬の投与設計では、体表面積補正を外した個別化eGFRを基本に参照します。"
  );

  if (metrics.egfrIndividualized != null) {
    summary.push(
      `個別化eGFR: ${metrics.egfrIndividualized.toFixed(1)} mL/min`
    );
  }

  if (input.frailtyFlag || input.cancerFlag) {
    warnings.push(
      "サルコペニア/低筋肉量が疑われる場合、Crベースの値は腎機能を過大評価する可能性があります。シスタチンCの追加測定を検討してください。"
    );
  }

  if (input.akiFlag) {
    warnings.push(
      "AKIが疑われます。推算式は急性期の腎機能を正確に反映しない可能性があります。"
    );
  }

  notes.push(
    "一部の薬剤（例: バンコマイシン、ゲンタマイシン）ではCG式CrClが使用基準となる場合があります。添付文書を確認してください。"
  );
  notes.push("薬剤によってはeGFRcysとの比較が診断的に有用なことがあります。");

  return {
    primaryMetric: "egfrIndividualized",
    summary,
    warnings,
    notes,
  };
}

// ---- DOAC/抗凝固 解釈 -------------------------------------

export function buildDOACInterpretation(
  input: PatientInput,
  metrics: CalculatedMetrics
): Interpretation {
  const warnings: string[] = [];
  const summary: string[] = [];
  const notes: string[] = [];

  const crcl = metrics.crclCockcroftGault;

  summary.push(
    "DOACの適応・減量・禁忌判定では、Cockcroft–Gault式CrClを優先して参照してください。"
  );

  if (crcl != null) {
    if (crcl < 15) {
      warnings.push(
        `【禁忌相当】CrCl ${crcl.toFixed(1)} mL/min — ほとんどのDOACが使用禁忌です。抗凝固療法の継続を専門医と検討してください。`
      );
    } else if (crcl < 30) {
      warnings.push(
        `【強い警告】CrCl ${crcl.toFixed(1)} mL/min — 多くのDOACで禁忌または使用不可の閾値に達しています。薬剤ごとの添付文書を必ず確認してください。`
      );
    } else if (crcl < 50) {
      warnings.push(
        `【閾値付近】CrCl ${crcl.toFixed(1)} mL/min — 減量基準に該当する可能性があります。薬剤ごとの基準を確認してください。`
      );
    } else {
      summary.push(`CrCl ${crcl.toFixed(1)} mL/min — 通常用量の範囲内です（薬剤別添付文書で確認してください）。`);
    }
  }

  if (
    input.frailtyFlag ||
    input.amputationFlag ||
    input.edemaFlag
  ) {
    warnings.push(
      "高齢・低体重・サルコペニア・浮腫などがある場合、CG式による実際の腎機能評価に注意が必要です。"
    );
  }

  if (metrics.egfrIndividualized != null && crcl != null) {
    const diff =
      Math.abs(metrics.egfrIndividualized - crcl) /
      Math.max(metrics.egfrIndividualized, crcl);
    if (diff >= 0.2) {
      notes.push(
        `個別化eGFR (${metrics.egfrIndividualized.toFixed(1)}) と CrCl (${crcl.toFixed(1)}) に20%以上の乖離があります。特に閾値付近では慎重な評価が必要です。`
      );
    }
  }

  notes.push(
    "DOAC（ダビガトラン、リバーロキサバン、アピキサバン、エドキサバン）はそれぞれ減量・禁忌基準が異なります。"
  );
  notes.push("ワルファリンではeGFRよりもPT-INRによる管理が中心となります。");

  return {
    primaryMetric: "crclCockcroftGault",
    summary,
    warnings,
    notes,
  };
}

// ---- 特殊条件 解釈 ----------------------------------------

export function buildSpecialInterpretation(
  input: PatientInput,
  metrics: CalculatedMetrics
): Interpretation {
  const warnings: string[] = [];
  const summary: string[] = [];
  const notes: string[] = [];

  const hasSpecialFlag =
    input.akiFlag ||
    input.dialysisFlag ||
    input.frailtyFlag ||
    input.amputationFlag ||
    input.edemaFlag ||
    input.cancerFlag;

  if (!hasSpecialFlag) {
    summary.push("現在、特殊条件フラグは設定されていません。");
    notes.push(
      "AKI疑い・透析・サルコペニア・四肢切断・浮腫/腹水・がんがある場合はフラグを設定してください。"
    );
  } else {
    summary.push(
      "特殊条件が設定されています。推算式のみで腎機能を評価するのは危険な可能性があります。"
    );
  }

  if (input.akiFlag) {
    warnings.push(
      "AKI疑い: 血清Crが急速に変動している場合、推算式は定常状態を前提としているため信頼できません。実測値や繰り返し測定が必要です。"
    );
  }

  if (input.dialysisFlag) {
    warnings.push(
      "透析中: eGFR・CrCl推算式は透析患者に適用できません。残腎機能の評価には別途専門的評価が必要です。"
    );
  }

  if (input.frailtyFlag) {
    warnings.push(
      "高度サルコペニア/フレイル: 筋肉量が著しく低下している場合、Crは筋肉代謝物であるため、eGFR・CrClが腎機能を実際より高く評価する可能性があります。シスタチンCが有用です。"
    );
    if (metrics.egfrCysIndividualized == null) {
      notes.push("シスタチンCを追加測定することを強く推奨します。");
    }
  }

  if (input.amputationFlag) {
    warnings.push(
      "四肢切断: 実際の筋肉量と体重の乖離により、CG式・eGFR推算式の精度が低下します。"
    );
  }

  if (input.edemaFlag) {
    warnings.push(
      "浮腫/腹水: 実際の筋肉量より体重が過剰に多い場合、CG式が腎機能を過大評価する可能性があります。浮腫のない「乾燥体重」での評価を検討してください。"
    );
  }

  if (input.cancerFlag) {
    warnings.push(
      "がんあり: 栄養障害・筋肉量低下によりCrが低下し、eGFR・CrClが腎機能を過大評価する可能性があります。"
    );
  }

  if (metrics.egfrCysIndividualized != null && metrics.egfrIndividualized != null) {
    const diff =
      Math.abs(metrics.egfrIndividualized - metrics.egfrCysIndividualized) /
      Math.max(metrics.egfrIndividualized, metrics.egfrCysIndividualized);
    if (diff >= 0.2) {
      notes.push(
        `Crベース指標とCysC指標の乖離が大きい (個別化eGFR: ${metrics.egfrIndividualized.toFixed(1)} vs 個別化eGFRcys: ${metrics.egfrCysIndividualized.toFixed(1)})。CysC値をより重視することを検討してください。`
      );
    }
  }

  notes.push(
    "これらの状況では推算式に頼らず、腎臓内科または専門科へのコンサルトを検討してください。"
  );
  notes.push(
    "薬剤投与量の決定には、最も保守的な（低い）指標値を参考にすることが安全です。"
  );

  return {
    primaryMetric: "special",
    summary,
    warnings,
    notes,
  };
}

// ---- AssessmentResult ビルダー ----------------------------

export function buildAssessmentResult(input: PatientInput): AssessmentResult {
  const normalized = normalizeInput(input);
  const metrics = calculateAllMetrics(normalized);
  const globalWarnings = buildGlobalWarnings(normalized, metrics);

  return {
    input: normalized,
    metrics,
    globalWarnings,
    interpretations: {
      ckd: buildCKDInterpretation(normalized, metrics),
      general: buildGeneralDrugInterpretation(normalized, metrics),
      doac: buildDOACInterpretation(normalized, metrics),
      special: buildSpecialInterpretation(normalized, metrics),
    },
  };
}
