import fs from "node:fs";
import path from "node:path";
import { SessionReport } from "./types.js";

function computeRiskScore(report: SessionReport): number {
  let score = 0;
  score += report.blockedPaths.length > 0 ? 35 : 0;
  score += report.budget.filesTouched > report.budgetLimits.maxFiles ? 25 : 0;
  score += report.budget.totalLineDelta > report.budgetLimits.maxLines ? 20 : 0;
  score += report.cascadeCount >= 1 ? Math.min(20, report.cascadeCount * 7) : 0;
  if (report.status === "halted") score += 15;
  return Math.min(100, score);
}

export function finalizeReport(report: Omit<SessionReport, "riskScore">): SessionReport {
  const enriched: SessionReport = {
    ...report,
    riskScore: 0
  };
  enriched.riskScore = computeRiskScore(enriched);
  return enriched;
}

export function writeReport(report: SessionReport): string {
  const dir = path.resolve(process.cwd(), ".agent-blast-radius");
  fs.mkdirSync(dir, { recursive: true });

  const mdPath = path.join(dir, "blast-radius-report.md");
  const jsonPath = path.join(dir, "blast-radius-report.json");

  const md = [
    "# Agent Blast Radius Report",
    `- Status: **${report.status}**`,
    `- Reason: ${report.reason}`,
    `- Command: \`${report.command}\``,
    `- Time: ${report.startedAt} → ${report.endedAt}`,
    "",
    "## Budget",
    `- Files touched: ${report.budget.filesTouched} / ${report.budgetLimits.maxFiles}`,
    `- Line delta: ${report.budget.totalLineDelta} / ${report.budgetLimits.maxLines}`,
    `- Added: ${report.budget.linesAdded}, Removed: ${report.budget.linesRemoved}`,
    "",
    "## Scope",
    `- Allowed touched files: ${report.filesTouched.length}`,
    `- Blocked files: ${report.blockedPaths.length}`,
    ...(report.blockedPaths.length ? report.blockedPaths.map((x) => `  - ${x}`) : ["  - none"]),
    "",
    "## Cascade Breaker",
    `- Test trajectory: ${report.testTrajectory.join(" → ") || "none"}`,
    `- Cascade count: ${report.cascadeCount}`,
    "",
    "## Checkpoints",
    ...(report.checkpoints.length ? report.checkpoints.map((x) => `- ${x}`) : ["- none"]),
    "",
    `## Risk Score: ${report.riskScore}/100`
  ].join("\n");

  fs.writeFileSync(mdPath, md);
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2));

  return mdPath;
}
