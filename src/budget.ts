import { ChangeBudget } from "./types.js";

export function calculateBudget(stats: Array<{ file: string; added: number; removed: number }>): ChangeBudget {
  const filesTouched = stats.length;
  const linesAdded = stats.reduce((acc, s) => acc + s.added, 0);
  const linesRemoved = stats.reduce((acc, s) => acc + s.removed, 0);

  return {
    filesTouched,
    linesAdded,
    linesRemoved,
    totalLineDelta: linesAdded + linesRemoved
  };
}

export function exceedsBudget(
  budget: ChangeBudget,
  limits: { maxFiles: number; maxLines: number }
): { exceeded: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (budget.filesTouched > limits.maxFiles) {
    reasons.push(`files touched ${budget.filesTouched} > ${limits.maxFiles}`);
  }
  if (budget.totalLineDelta > limits.maxLines) {
    reasons.push(`line delta ${budget.totalLineDelta} > ${limits.maxLines}`);
  }

  return { exceeded: reasons.length > 0, reasons };
}
