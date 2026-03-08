"use client";

// ============================================================
// WarningBanner — 警告バナー
// ============================================================

type WarningBannerProps = {
  messages: string[];
  level?: "warning" | "danger";
};

export function WarningBanner({
  messages,
  level = "warning",
}: WarningBannerProps) {
  if (messages.length === 0) return null;

  const colorClass =
    level === "danger"
      ? "bg-red-50 border-red-400 text-red-800"
      : "bg-orange-50 border-orange-400 text-orange-800";

  const iconColor = level === "danger" ? "text-red-500" : "text-orange-500";

  return (
    <div className={`rounded-lg border-l-4 ${colorClass} p-4`}>
      <div className="flex items-start gap-2">
        <svg
          className={`mt-0.5 h-5 w-5 flex-shrink-0 ${iconColor}`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
            clipRule="evenodd"
          />
        </svg>
        <ul className="space-y-1">
          {messages.map((msg, i) => (
            <li key={i} className="text-sm font-medium">
              {msg}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
