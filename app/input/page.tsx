"use client";

// ============================================================
// 患者入力画面
// ============================================================

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { PageLayout } from "@/components/ui/PageLayout";
import { PageTitle } from "@/components/ui/PageTitle";
import { InputNumberField } from "@/components/ui/InputNumberField";
import { CheckboxField } from "@/components/ui/CheckboxField";
import { MetricCard } from "@/components/ui/MetricCard";
import { useAppContext } from "@/lib/context";
import { validateInput, calculateAllMetrics, normalizeInput } from "@/lib/calculations";
import { buildAssessmentResult } from "@/lib/interpretations";
import type { PatientInput, Sex, ValidationError } from "@/lib/types";

type FormState = {
  age: string;
  sex: Sex;
  heightCm: string;
  weightKg: string;
  serumCreatinine: string;
  cystatinC: string;
  akiFlag: boolean;
  dialysisFlag: boolean;
  frailtyFlag: boolean;
  amputationFlag: boolean;
  edemaFlag: boolean;
  cancerFlag: boolean;
};

const initialForm: FormState = {
  age: "",
  sex: "male",
  heightCm: "",
  weightKg: "",
  serumCreatinine: "",
  cystatinC: "",
  akiFlag: false,
  dialysisFlag: false,
  frailtyFlag: false,
  amputationFlag: false,
  edemaFlag: false,
  cancerFlag: false,
};

function formToInput(form: FormState): PatientInput {
  return {
    age: parseFloat(form.age) || 0,
    sex: form.sex,
    heightCm: parseFloat(form.heightCm) || 0,
    weightKg: parseFloat(form.weightKg) || 0,
    serumCreatinine: parseFloat(form.serumCreatinine) || 0,
    creatinineUnit: "mg/dL",
    cystatinC: form.cystatinC ? parseFloat(form.cystatinC) : null,
    akiFlag: form.akiFlag,
    dialysisFlag: form.dialysisFlag,
    frailtyFlag: form.frailtyFlag,
    amputationFlag: form.amputationFlag,
    edemaFlag: form.edemaFlag,
    cancerFlag: form.cancerFlag,
  };
}

export default function InputPage() {
  const router = useRouter();
  const { state, dispatch } = useAppContext();

  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<ValidationError[]>([]);

  // リアルタイムプレビュー用
  const previewInput = formToInput(form);
  const hasBasicInput =
    previewInput.age > 0 &&
    previewInput.heightCm > 0 &&
    previewInput.weightKg > 0 &&
    previewInput.serumCreatinine > 0;
  const preview = hasBasicInput ? calculateAllMetrics(normalizeInput(previewInput)) : null;

  const getError = useCallback(
    (field: string) => errors.find((e) => e.field === field)?.message,
    [errors]
  );

  const handleCalculate = () => {
    const input = formToInput(form);
    const validationResult = validateInput(input);

    if (!validationResult.valid) {
      setErrors(validationResult.errors);
      return;
    }
    setErrors([]);

    const result = buildAssessmentResult({
      ...input,
      selectedPurpose: state.selectedPurpose,
    });

    dispatch({ type: "SET_PATIENT_INPUT", payload: input });
    dispatch({ type: "SET_ASSESSMENT_RESULT", payload: result });

    router.push("/result");
  };

  const handleClear = () => {
    setForm(initialForm);
    setErrors([]);
  };

  return (
    <PageLayout>
      <PageTitle
        title="患者情報入力"
        subtitle="必須項目を入力して「計算する」を押してください"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 左カラム: 患者基本情報 */}
        <div className="space-y-6">
          <section>
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">
              基本情報（必須）
            </h2>
            <div className="space-y-4">
              <InputNumberField
                id="age"
                label="年齢"
                value={form.age}
                onChange={(v) => setForm((f) => ({ ...f, age: v }))}
                unit="歳"
                placeholder="例: 72"
                required
                min={0}
                max={120}
                error={getError("age")}
              />

              {/* 性別 */}
              <div className="space-y-1">
                <label className="block text-sm font-medium text-gray-700">
                  性別 <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-3">
                  {[
                    { value: "male", label: "男性" },
                    { value: "female", label: "女性" },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex items-center gap-2 rounded-lg border-2 px-4 py-2 cursor-pointer text-sm font-medium transition-colors ${
                        form.sex === opt.value
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="sex"
                        value={opt.value}
                        checked={form.sex === opt.value}
                        onChange={() =>
                          setForm((f) => ({ ...f, sex: opt.value as Sex }))
                        }
                        className="sr-only"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>

              <InputNumberField
                id="height"
                label="身長"
                value={form.heightCm}
                onChange={(v) => setForm((f) => ({ ...f, heightCm: v }))}
                unit="cm"
                placeholder="例: 165"
                required
                min={30}
                max={250}
                error={getError("heightCm")}
              />

              <InputNumberField
                id="weight"
                label="体重"
                value={form.weightKg}
                onChange={(v) => setForm((f) => ({ ...f, weightKg: v }))}
                unit="kg"
                placeholder="例: 60"
                required
                min={1}
                max={300}
                error={getError("weightKg")}
              />

              <InputNumberField
                id="cr"
                label="血清クレアチニン（Cr）"
                value={form.serumCreatinine}
                onChange={(v) => setForm((f) => ({ ...f, serumCreatinine: v }))}
                unit="mg/dL"
                placeholder="例: 1.2"
                required
                min={0.1}
                max={20}
                step={0.1}
                error={getError("serumCreatinine")}
              />
            </div>
          </section>

          <section>
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">
              任意入力
            </h2>
            <InputNumberField
              id="cysc"
              label="シスタチンC（CysC）"
              value={form.cystatinC}
              onChange={(v) => setForm((f) => ({ ...f, cystatinC: v }))}
              unit="mg/L"
              placeholder="例: 1.5"
              min={0.1}
              max={15}
              step={0.1}
              error={getError("cystatinC")}
            />
            <p className="text-xs text-gray-400 mt-1">
              未入力の場合、CysC系指標は計算されません。
            </p>
          </section>
        </div>

        {/* 右カラム: 特殊条件 + リアルタイムプレビュー */}
        <div className="space-y-6">
          <section>
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">
              特殊条件フラグ
            </h2>
            <div className="space-y-2">
              <CheckboxField
                id="aki"
                label="AKI疑い（急性腎障害）"
                description="推算式の信頼性が低下します"
                checked={form.akiFlag}
                onChange={(v) => setForm((f) => ({ ...f, akiFlag: v }))}
                warningLevel="danger"
              />
              <CheckboxField
                id="dialysis"
                label="透析中"
                description="推算式は適用外です"
                checked={form.dialysisFlag}
                onChange={(v) => setForm((f) => ({ ...f, dialysisFlag: v }))}
                warningLevel="danger"
              />
              <CheckboxField
                id="frailty"
                label="高度サルコペニア / フレイル"
                description="Crベースの指標が過大評価になる可能性あり"
                checked={form.frailtyFlag}
                onChange={(v) => setForm((f) => ({ ...f, frailtyFlag: v }))}
                warningLevel="warning"
              />
              <CheckboxField
                id="amputation"
                label="四肢切断"
                description="体重と筋肉量が乖離する可能性あり"
                checked={form.amputationFlag}
                onChange={(v) => setForm((f) => ({ ...f, amputationFlag: v }))}
                warningLevel="warning"
              />
              <CheckboxField
                id="edema"
                label="浮腫 / 腹水"
                description="CG式が過大評価になる可能性あり"
                checked={form.edemaFlag}
                onChange={(v) => setForm((f) => ({ ...f, edemaFlag: v }))}
                warningLevel="warning"
              />
              <CheckboxField
                id="cancer"
                label="がんあり"
                description="栄養障害・筋肉量低下に注意"
                checked={form.cancerFlag}
                onChange={(v) => setForm((f) => ({ ...f, cancerFlag: v }))}
                warningLevel="warning"
              />
            </div>
          </section>

          {/* リアルタイムプレビュー */}
          {preview && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">
                速算プレビュー
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <MetricCard
                  label="標準化eGFR"
                  value={preview.egfrStandardized}
                  unit="mL/min/1.73m²"
                  size="sm"
                />
                <MetricCard
                  label="個別化eGFR"
                  value={preview.egfrIndividualized}
                  unit="mL/min"
                  size="sm"
                />
                <MetricCard
                  label="CG式CrCl"
                  value={preview.crclCockcroftGault}
                  unit="mL/min"
                  size="sm"
                />
                {preview.egfrCys != null && (
                  <MetricCard
                    label="標準化eGFRcys"
                    value={preview.egfrCys}
                    unit="mL/min/1.73m²"
                    size="sm"
                  />
                )}
              </div>
              <p className="text-xs text-gray-400 mt-2 text-center">
                ※ 速算プレビューです。確定結果は「計算する」を押してください。
              </p>
            </section>
          )}
        </div>
      </div>

      {/* ボタン */}
      <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-end">
        <button
          onClick={() => router.back()}
          className="rounded-xl border border-gray-300 px-6 py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
        >
          戻る
        </button>
        <button
          onClick={handleClear}
          className="rounded-xl border border-gray-300 px-6 py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
        >
          クリア
        </button>
        <button
          onClick={handleCalculate}
          className="rounded-xl bg-blue-600 px-8 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 transition-colors"
        >
          計算する
        </button>
      </div>
    </PageLayout>
  );
}
