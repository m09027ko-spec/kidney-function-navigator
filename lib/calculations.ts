// ============================================================
// 腎機能指標ナビ — 計算ロジック
// ============================================================

import type {
  PatientInput,
  CalculatedMetrics,
  ValidationResult,
  GStage,
} from "./types";

// ---- 入力の正規化 ----------------------------------------

export function normalizeInput(input: PatientInput): PatientInput {
  return {
    ...input,
    age: Number(input.age),
    heightCm: Number(input.heightCm),
    weightKg: Number(input.weightKg),
    serumCreatinine: Number(input.serumCreatinine),
    cystatinC:
      input.cystatinC != null && input.cystatinC !== undefined
        ? Number(input.cystatinC)
        : null,
  };
}

// ---- バリデーション --------------------------------------

export function validateInput(input: PatientInput): ValidationResult {
  const errors: Array<{ field: string; message: string }> = [];

  if (!input.age || isNaN(input.age) || input.age < 0 || input.age > 120) {
    errors.push({ field: "age", message: "年齢は0〜120の範囲で入力してください" });
  }
  if (
    !input.heightCm ||
    isNaN(input.heightCm) ||
    input.heightCm < 30 ||
    input.heightCm > 250
  ) {
    errors.push({
      field: "heightCm",
      message: "身長は30〜250 cmの範囲で入力してください",
    });
  }
  if (
    !input.weightKg ||
    isNaN(input.weightKg) ||
    input.weightKg < 1 ||
    input.weightKg > 300
  ) {
    errors.push({
      field: "weightKg",
      message: "体重は1〜300 kgの範囲で入力してください",
    });
  }
  if (
    !input.serumCreatinine ||
    isNaN(input.serumCreatinine) ||
    input.serumCreatinine < 0.1 ||
    input.serumCreatinine > 20
  ) {
    errors.push({
      field: "serumCreatinine",
      message: "血清Crは0.1〜20 mg/dLの範囲で入力してください",
    });
  }
  if (
    input.cystatinC != null &&
    (isNaN(input.cystatinC) ||
      input.cystatinC < 0.1 ||
      input.cystatinC > 15)
  ) {
    errors.push({
      field: "cystatinC",
      message: "シスタチンCは0.1〜15 mg/Lの範囲で入力してください",
    });
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }
  return { valid: true };
}

// ---- BSA (Mosteller) ------------------------------------

/**
 * 体表面積 (m²) — Mosteller式
 * BSA = sqrt(height_cm * weight_kg / 3600)
 */
export function calculateBSA(input: {
  heightCm: number;
  weightKg: number;
}): number {
  return Math.sqrt((input.heightCm * input.weightKg) / 3600);
}

// ---- 標準化eGFR (日本人式、Crベース) --------------------

/**
 * 標準化eGFR (mL/min/1.73m²)
 * 成人男性: 194 × Cr^-1.094 × age^-0.287
 * 女性補正: × 0.739
 */
export function calculateEgfrStandardized(input: {
  age: number;
  sex: "male" | "female";
  serumCreatinine: number;
}): number {
  const base =
    194 *
    Math.pow(input.serumCreatinine, -1.094) *
    Math.pow(input.age, -0.287);
  return input.sex === "female" ? base * 0.739 : base;
}

// ---- 個別化eGFR ----------------------------------------

/**
 * 個別化eGFR (mL/min) = 標準化eGFR × BSA / 1.73
 */
export function calculateEgfrIndividualized(
  egfrStandardized: number,
  bsa: number
): number {
  return egfrStandardized * (bsa / 1.73);
}

// ---- Cockcroft–Gault CrCl ------------------------------

/**
 * CrCl (mL/min) — Cockcroft–Gault式
 * CrCl = ((140 - age) × weight_kg) / (72 × Scr)
 * 女性: × 0.85
 */
export function calculateCockcroftGault(input: {
  age: number;
  sex: "male" | "female";
  weightKg: number;
  serumCreatinine: number;
}): number {
  const base =
    ((140 - input.age) * input.weightKg) /
    (72 * input.serumCreatinine);
  return input.sex === "female" ? base * 0.85 : base;
}

// ---- 標準化eGFRcys (日本人式) --------------------------

/**
 * 標準化eGFRcys (mL/min/1.73m²) — シスタチンCベース
 * 男性: (104 × CysC^-1.019 × 0.996^age) - 8
 * 女性: (104 × CysC^-1.019 × 0.996^age × 0.929) - 8
 */
export function calculateEgfrCys(input: {
  age: number;
  sex: "male" | "female";
  cystatinC: number;
}): number {
  const base =
    104 *
    Math.pow(input.cystatinC, -1.019) *
    Math.pow(0.996, input.age);
  const withSexFactor = input.sex === "female" ? base * 0.929 : base;
  return withSexFactor - 8;
}

// ---- 個別化eGFRcys ------------------------------------

/**
 * 個別化eGFRcys (mL/min) = 標準化eGFRcys × BSA / 1.73
 */
export function calculateEgfrCysIndividualized(
  egfrCys: number,
  bsa: number
): number {
  return egfrCys * (bsa / 1.73);
}

// ---- G区分 (CKD分類) ------------------------------------

/**
 * 標準化eGFRによるCKD G区分
 */
export function getGStage(egfrStandardized: number): GStage {
  if (egfrStandardized >= 90) return "G1";
  if (egfrStandardized >= 60) return "G2";
  if (egfrStandardized >= 45) return "G3a";
  if (egfrStandardized >= 30) return "G3b";
  if (egfrStandardized >= 15) return "G4";
  return "G5";
}

// ---- 全指標の一括計算 ------------------------------------

/**
 * PatientInput から CalculatedMetrics を生成
 */
export function calculateAllMetrics(input: PatientInput): CalculatedMetrics {
  const normalized = normalizeInput(input);

  const bsa = calculateBSA(normalized);
  const egfrStandardized = calculateEgfrStandardized(normalized);
  const egfrIndividualized = calculateEgfrIndividualized(
    egfrStandardized,
    bsa
  );
  const crclCockcroftGault = calculateCockcroftGault(normalized);

  let egfrCys: number | null = null;
  let egfrCysIndividualized: number | null = null;

  if (
    normalized.cystatinC != null &&
    normalized.cystatinC > 0
  ) {
    egfrCys = calculateEgfrCys({
      age: normalized.age,
      sex: normalized.sex,
      cystatinC: normalized.cystatinC,
    });
    egfrCysIndividualized = calculateEgfrCysIndividualized(egfrCys, bsa);
  }

  return {
    bsa,
    egfrStandardized,
    egfrIndividualized,
    crclCockcroftGault,
    egfrCys,
    egfrCysIndividualized,
  };
}
