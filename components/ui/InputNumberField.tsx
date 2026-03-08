"use client";

// ============================================================
// InputNumberField — 数値入力フィールド
// ============================================================

type InputNumberFieldProps = {
  label: string;
  id: string;
  value: string;
  onChange: (v: string) => void;
  unit?: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
  min?: number;
  max?: number;
  step?: number;
};

export function InputNumberField({
  label,
  id,
  value,
  onChange,
  unit,
  placeholder,
  error,
  required = false,
  min,
  max,
  step = 1,
}: InputNumberFieldProps) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          className={`block w-full rounded-lg border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            error
              ? "border-red-400 bg-red-50"
              : "border-gray-300 bg-white"
          }`}
        />
        {unit && (
          <span className="text-sm text-gray-500 whitespace-nowrap">{unit}</span>
        )}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
