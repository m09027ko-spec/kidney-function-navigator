"use client";

// ============================================================
// InterpretationBox — 解釈・注意点テキストボックス
// ============================================================

type InterpretationBoxProps = {
  title: string;
  items: string[];
  variant?: "default" | "note";
};

export function InterpretationBox({
  title,
  items,
  variant = "default",
}: InterpretationBoxProps) {
  if (items.length === 0) return null;

  const bgColor = variant === "note" ? "bg-gray-50" : "bg-blue-50";
  const borderColor = variant === "note" ? "border-gray-200" : "border-blue-200";
  const titleColor = variant === "note" ? "text-gray-600" : "text-blue-700";

  return (
    <div className={`rounded-lg border ${borderColor} ${bgColor} p-4`}>
      <div className={`text-xs font-bold uppercase tracking-wide ${titleColor} mb-2`}>
        {title}
      </div>
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className="text-sm text-gray-700">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
