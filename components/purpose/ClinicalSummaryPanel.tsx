"use client";

// ============================================================
// ClinicalSummaryPanel — 患者サマリー・解釈・注意点まとめ
// ============================================================

import { WarningBanner } from "@/components/ui/WarningBanner";
import { InterpretationBox } from "@/components/ui/InterpretationBox";
import type { Interpretation } from "@/lib/types";

type ClinicalSummaryPanelProps = {
  interpretation: Interpretation;
  globalWarnings?: string[];
};

export function ClinicalSummaryPanel({
  interpretation,
  globalWarnings = [],
}: ClinicalSummaryPanelProps) {
  const allWarnings = [...globalWarnings, ...interpretation.warnings];

  return (
    <div className="space-y-4">
      {allWarnings.length > 0 && (
        <WarningBanner messages={allWarnings} level="warning" />
      )}
      {interpretation.summary.length > 0 && (
        <InterpretationBox title="今回の患者での解釈" items={interpretation.summary} />
      )}
      {interpretation.notes.length > 0 && (
        <InterpretationBox title="注意点" items={interpretation.notes} variant="note" />
      )}
    </div>
  );
}
