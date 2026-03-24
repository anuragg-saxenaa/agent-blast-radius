import { execSync } from "node:child_process";

export function runTests(command: string): "pass" | "fail" {
  try {
    execSync(command, { stdio: "pipe", cwd: process.cwd() });
    return "pass";
  } catch {
    return "fail";
  }
}

export function detectCascade(
  trajectory: Array<"pass" | "fail">,
  threshold: number
): { triggered: boolean; count: number } {
  let failStreak = 0;
  for (const result of trajectory) {
    if (result === "fail") {
      failStreak += 1;
    }
  }
  return { triggered: failStreak >= threshold, count: failStreak };
}
