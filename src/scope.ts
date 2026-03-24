import { minimatch } from "minimatch";
import { GuardConfig } from "./types.js";

export interface ScopeResult {
  blocked: string[];
  allowed: string[];
}

export function evaluateScope(files: string[], config: GuardConfig): ScopeResult {
  const blocked: string[] = [];
  const allowed: string[] = [];

  for (const file of files) {
    const denied = config.deny.some((pattern) => minimatch(file, pattern, { dot: true }));
    const permitted = config.allowed.some((pattern) => minimatch(file, pattern, { dot: true }));

    if (denied || !permitted) {
      blocked.push(file);
      continue;
    }

    allowed.push(file);
  }

  return { blocked, allowed };
}
