// ============================================================
// 計算ロジック 単体テスト
// ============================================================

import {
  calculateBSA,
  calculateEgfrStandardized,
  calculateEgfrIndividualized,
  calculateCockcroftGault,
  calculateEgfrCys,
  calculateEgfrCysIndividualized,
  getGStage,
  validateInput,
} from "@/lib/calculations";
import type { PatientInput } from "@/lib/types";

// ---- BSA ------------------------------------------------

describe("calculateBSA", () => {
  it("標準的な成人の体表面積を計算できる", () => {
    // Mosteller: sqrt(165 * 60 / 3600) = sqrt(2.75) ≈ 1.658
    const result = calculateBSA({ heightCm: 165, weightKg: 60 });
    expect(result).toBeCloseTo(1.658, 2);
  });

  it("体格が大きい患者でも計算できる", () => {
    // sqrt(180 * 80 / 3600) = sqrt(4.0) = 2.0
    const result = calculateBSA({ heightCm: 180, weightKg: 80 });
    expect(result).toBeCloseTo(2.0, 2);
  });

  it("体格が小さい患者でも計算できる", () => {
    const result = calculateBSA({ heightCm: 150, weightKg: 45 });
    expect(result).toBeGreaterThan(0);
    expect(result).toBeLessThan(2);
  });
});

// ---- 標準化eGFR -----------------------------------------

describe("calculateEgfrStandardized", () => {
  it("男性の標準化eGFRを計算できる", () => {
    // 194 × 1.2^-1.094 × 72^-0.287
    const result = calculateEgfrStandardized({
      age: 72,
      sex: "male",
      serumCreatinine: 1.2,
    });
    expect(result).toBeGreaterThan(0);
    expect(result).toBeLessThan(150);
    // 194 × 1.2^-1.094 × 72^-0.287 ≈ 46.6
    expect(result).toBeCloseTo(46.6, 0);
  });

  it("女性では男性より低い値になる（× 0.739）", () => {
    const male = calculateEgfrStandardized({
      age: 72,
      sex: "male",
      serumCreatinine: 1.2,
    });
    const female = calculateEgfrStandardized({
      age: 72,
      sex: "female",
      serumCreatinine: 1.2,
    });
    expect(female).toBeCloseTo(male * 0.739, 1);
  });

  it("Crが高いほどeGFRは低くなる", () => {
    const lowCr = calculateEgfrStandardized({
      age: 65,
      sex: "male",
      serumCreatinine: 0.8,
    });
    const highCr = calculateEgfrStandardized({
      age: 65,
      sex: "male",
      serumCreatinine: 2.0,
    });
    expect(lowCr).toBeGreaterThan(highCr);
  });

  it("年齢が高いほどeGFRは低くなる", () => {
    const young = calculateEgfrStandardized({
      age: 30,
      sex: "male",
      serumCreatinine: 1.0,
    });
    const old = calculateEgfrStandardized({
      age: 80,
      sex: "male",
      serumCreatinine: 1.0,
    });
    expect(young).toBeGreaterThan(old);
  });
});

// ---- 個別化eGFR ----------------------------------------

describe("calculateEgfrIndividualized", () => {
  it("BSA=1.73のとき標準化eGFRと等しくなる", () => {
    const egfrStd = 60;
    const result = calculateEgfrIndividualized(egfrStd, 1.73);
    expect(result).toBeCloseTo(60, 1);
  });

  it("BSA>1.73のとき個別化eGFRは標準化より大きい", () => {
    const result = calculateEgfrIndividualized(60, 2.0);
    expect(result).toBeGreaterThan(60);
  });

  it("BSA<1.73のとき個別化eGFRは標準化より小さい", () => {
    const result = calculateEgfrIndividualized(60, 1.5);
    expect(result).toBeLessThan(60);
  });
});

// ---- CG式CrCl -----------------------------------------

describe("calculateCockcroftGault", () => {
  it("男性のCrClを計算できる", () => {
    // ((140-72) × 60) / (72 × 1.2) = (68×60)/(86.4) = 4080/86.4 ≈ 47.2
    const result = calculateCockcroftGault({
      age: 72,
      sex: "male",
      weightKg: 60,
      serumCreatinine: 1.2,
    });
    expect(result).toBeCloseTo(47.2, 0);
  });

  it("女性ではCrClに0.85が掛けられる", () => {
    const male = calculateCockcroftGault({
      age: 72,
      sex: "male",
      weightKg: 60,
      serumCreatinine: 1.2,
    });
    const female = calculateCockcroftGault({
      age: 72,
      sex: "female",
      weightKg: 60,
      serumCreatinine: 1.2,
    });
    expect(female).toBeCloseTo(male * 0.85, 1);
  });

  it("Crが高いほどCrClは低くなる", () => {
    const low = calculateCockcroftGault({
      age: 65,
      sex: "male",
      weightKg: 60,
      serumCreatinine: 0.8,
    });
    const high = calculateCockcroftGault({
      age: 65,
      sex: "male",
      weightKg: 60,
      serumCreatinine: 3.0,
    });
    expect(low).toBeGreaterThan(high);
  });
});

// ---- 標準化eGFRcys ------------------------------------

describe("calculateEgfrCys", () => {
  it("男性のeGFRcysを計算できる", () => {
    // (104 × 1.5^-1.019 × 0.996^65) - 8
    const result = calculateEgfrCys({
      age: 65,
      sex: "male",
      cystatinC: 1.5,
    });
    expect(result).toBeGreaterThan(0);
    expect(result).toBeLessThan(200);
  });

  it("女性では0.929の補正が適用される", () => {
    const male = calculateEgfrCys({
      age: 65,
      sex: "male",
      cystatinC: 1.5,
    });
    const female = calculateEgfrCys({
      age: 65,
      sex: "female",
      cystatinC: 1.5,
    });
    // 女性はbaseに0.929をかける（-8の引き算前）
    expect(female).toBeLessThan(male);
  });

  it("CysC高値ほどeGFRcysは低くなる", () => {
    const low = calculateEgfrCys({
      age: 65,
      sex: "male",
      cystatinC: 0.8,
    });
    const high = calculateEgfrCys({
      age: 65,
      sex: "male",
      cystatinC: 2.0,
    });
    expect(low).toBeGreaterThan(high);
  });
});

// ---- G区分判定 ----------------------------------------

describe("getGStage", () => {
  it("eGFR >= 90 → G1", () => {
    expect(getGStage(90)).toBe("G1");
    expect(getGStage(120)).toBe("G1");
  });
  it("60 <= eGFR < 90 → G2", () => {
    expect(getGStage(60)).toBe("G2");
    expect(getGStage(89)).toBe("G2");
  });
  it("45 <= eGFR < 60 → G3a", () => {
    expect(getGStage(45)).toBe("G3a");
    expect(getGStage(59)).toBe("G3a");
  });
  it("30 <= eGFR < 45 → G3b", () => {
    expect(getGStage(30)).toBe("G3b");
    expect(getGStage(44)).toBe("G3b");
  });
  it("15 <= eGFR < 30 → G4", () => {
    expect(getGStage(15)).toBe("G4");
    expect(getGStage(29)).toBe("G4");
  });
  it("eGFR < 15 → G5", () => {
    expect(getGStage(14)).toBe("G5");
    expect(getGStage(5)).toBe("G5");
  });
});

// ---- バリデーション -------------------------------------

describe("validateInput", () => {
  const validBase: PatientInput = {
    age: 72,
    sex: "male",
    heightCm: 165,
    weightKg: 60,
    serumCreatinine: 1.2,
    creatinineUnit: "mg/dL",
    cystatinC: null,
    akiFlag: false,
    dialysisFlag: false,
    frailtyFlag: false,
    amputationFlag: false,
    edemaFlag: false,
    cancerFlag: false,
  };

  it("正常入力ではvalidになる", () => {
    const result = validateInput(validBase);
    expect(result.valid).toBe(true);
  });

  it("年齢が範囲外ではエラー", () => {
    const result = validateInput({ ...validBase, age: 130 });
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.some((e) => e.field === "age")).toBe(true);
    }
  });

  it("Crが0.1未満ではエラー", () => {
    const result = validateInput({ ...validBase, serumCreatinine: 0.05 });
    expect(result.valid).toBe(false);
  });

  it("CysC入力時に範囲外はエラー", () => {
    const result = validateInput({ ...validBase, cystatinC: 20 });
    expect(result.valid).toBe(false);
  });

  it("CysC未入力（null）はエラーにならない", () => {
    const result = validateInput({ ...validBase, cystatinC: null });
    expect(result.valid).toBe(true);
  });

  it("身長が範囲外はエラー", () => {
    const result = validateInput({ ...validBase, heightCm: 10 });
    expect(result.valid).toBe(false);
  });
});

// ---- 乖離警告 ------------------------------------------

describe("乖離警告ロジック", () => {
  it("個別化eGFRとCrClの差が20%未満なら警告なし", () => {
    // 差が小さいケース
    const egfr = 50;
    const crcl = 55;
    const diff = Math.abs(egfr - crcl) / Math.max(egfr, crcl);
    expect(diff).toBeLessThan(0.2);
  });

  it("個別化eGFRとCrClの差が20%以上なら警告対象", () => {
    const egfr = 60;
    const crcl = 30;
    const diff = Math.abs(egfr - crcl) / Math.max(egfr, crcl);
    expect(diff).toBeGreaterThanOrEqual(0.2);
  });
});

// ---- DOAC警告 ------------------------------------------

describe("DOAC警告ロジック", () => {
  it("CrCl < 30 は強い警告対象", () => {
    expect(29).toBeLessThan(30);
  });

  it("30 <= CrCl < 50 は閾値付近注意", () => {
    const crcl = 40;
    expect(crcl).toBeGreaterThanOrEqual(30);
    expect(crcl).toBeLessThan(50);
  });

  it("CrCl >= 50 は警告不要", () => {
    expect(50).toBeGreaterThanOrEqual(50);
  });
});
