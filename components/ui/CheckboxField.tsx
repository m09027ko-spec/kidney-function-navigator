"use client";

// ============================================================
// CheckboxField — チェックボックス
// ============================================================

type CheckboxFieldProps = {
  id: string;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  description?: string;
  warningLevel?: "warning" | "danger";
};

export function CheckboxField({
  id,
  label,
  checked,
  onChange,
  description,
  warningLevel,
}: CheckboxFieldProps) {
  const checkColor = warningLevel === "danger"
    ? "accent-red-500"
    : warningLevel === "warning"
    ? "accent-orange-500"
    : "accent-blue-500";

  return (
    <label
      htmlFor={id}
      className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
        checked
          ? warningLevel === "danger"
            ? "border-red-300 bg-red-50"
            : warningLevel === "warning"
            ? "border-orange-300 bg-orange-50"
            : "border-blue-300 bg-blue-50"
          : "border-gray-200 bg-white hover:bg-gray-50"
      }`}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className={`mt-0.5 h-4 w-4 rounded ${checkColor}`}
      />
      <div>
        <div className="text-sm font-medium text-gray-800">{label}</div>
        {description && (
          <div className="text-xs text-gray-500 mt-0.5">{description}</div>
        )}
      </div>
    </label>
  );
}
