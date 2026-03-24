export type SessionStatus = "running" | "halted" | "completed";

export interface GuardConfig {
  allowed: string[];
  deny: string[];
  maxFiles: number;
  maxLines: number;
  cascadeThreshold: number;
  testCommand: string;
  checkpointPrefix: string;
}

export interface ChangeBudget {
  filesTouched: number;
  linesAdded: number;
  linesRemoved: number;
  totalLineDelta: number;
}

export interface SessionReport {
  status: SessionStatus;
  reason: string;
  command: string;
  budget: ChangeBudget;
  budgetLimits: {
    maxFiles: number;
    maxLines: number;
  };
  filesTouched: string[];
  blockedPaths: string[];
  checkpoints: string[];
  cascadeCount: number;
  riskScore: number;
  testTrajectory: Array<"pass" | "fail">;
  startedAt: string;
  endedAt: string;
}
