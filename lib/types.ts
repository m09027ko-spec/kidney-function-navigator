// ============================================================
// 腎機能指標ナビ — 型定義
// ============================================================

export type Sex = "male" | "female";
export type CreatinineUnit = "mg/dL";
export type Purpose = "ckd" | "general" | "doac" | "special";

export type PatientInput = {
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  serumCreatinine: number;
  creatinineUnit: CreatinineUnit;
  cystatinC?: number | null;
  // 特殊条件フラグ
  akiFlag: boolean;
  dialysisFlag: boolean;
  frailtyFlag: boolean;
  amputationFlag: boolean;
  edemaFlag: boolean;
  cancerFlag: boolean;
  selectedPurpose?: Purpose | null;
};

export type CalculatedMetrics = {
  bsa: number | null;
  egfrStandardized: number | null;
  egfrIndividualized: number | null;
  crclCockcroftGault: number | null;
  egfrCys: number | null;
  egfrCysIndividualized: number | null;
};

export type PrimaryMetricKey =
  | "egfrStandardized"
  | "egfrIndividualized"
  | "crclCockcroftGault"
  | "special";

export type Interpretation = {
  primaryMetric: PrimaryMetricKey;
  summary: string[];
  warnings: string[];
  notes: string[];
};

export type AssessmentResult = {
  input: PatientInput;
  metrics: CalculatedMetrics;
  globalWarnings: string[];
  interpretations: {
    ckd: Interpretation;
    general: Interpretation;
    doac: Interpretation;
    special: Interpretation;
  };
};

// バリデーション
export type ValidationError = {
  field: string;
  message: string;
};

export type ValidationResult =
  | { valid: true }
  | { valid: false; errors: ValidationError[] };

// G区分（CKD分類）
export type GStage = "G1" | "G2" | "G3a" | "G3b" | "G4" | "G5";
