#!/usr/bin/env node
import { Command } from "commander";
import { execSync } from "node:child_process";
import { loadConfig, saveDefaultConfig } from "./config.js";
import { calculateBudget, exceedsBudget } from "./budget.js";
import {
  createCheckpoint,
  ensureGitRepo,
  getGit,
  getHead,
  getNumstatSince,
  rollbackToRef
} from "./git.js";
import { evaluateScope } from "./scope.js";
import { detectCascade, runTests } from "./test.js";
import { finalizeReport, writeReport } from "./report.js";

const program = new Command();

program.name("agent-blast-radius").description("Constrain AI coding blast radius").version("0.1.0");

program
  .command("init")
  .description("Create default .agent-blast-radius.json")
  .option("-c, --config <path>")
  .action((options) => {
    const path = saveDefaultConfig(options.config);
    console.log(`Created config: ${path}`);
  });

program
  .command("wrap")
  .description("Wrap any coding-agent command with guardrails")
  .requiredOption("--cmd <command>", "Command to run")
  .option("-c, --config <path>", "Path to config")
  .action(async (options) => {
    const config = loadConfig(options.config);
    const git = getGit();
    await ensureGitRepo(git);

    const startedAt = new Date().toISOString();
    const command = options.cmd as string;

    const baselineRef = await getHead(git);
    const checkpointLabel = `${config.checkpointPrefix}/${Date.now()}`;
    await createCheckpoint(git, checkpointLabel);

    const testTrajectory: Array<"pass" | "fail"> = [];

    try {
      execSync(command, { cwd: process.cwd(), stdio: "inherit", shell: "/bin/sh" });
    } catch {
      // continue; guardrails should still evaluate and report
    }

    const postTest = runTests(config.testCommand);
    testTrajectory.push(postTest);

    const stats = await getNumstatSince(git, baselineRef);
    const files = stats.map((x) => x.file);

    const scope = evaluateScope(files, config);
    const budget = calculateBudget(stats);
    const budgetCheck = exceedsBudget(budget, {
      maxFiles: config.maxFiles,
      maxLines: config.maxLines
    });
    const cascade = detectCascade(testTrajectory, config.cascadeThreshold);

    let status: "running" | "halted" | "completed" = "completed";
    let reason = "within scope + budget";

    if (scope.blocked.length > 0) {
      status = "halted";
      reason = `scope violation: ${scope.blocked.join(", ")}`;
    }

    if (budgetCheck.exceeded) {
      status = "halted";
      reason = `budget exceeded: ${budgetCheck.reasons.join("; ")}`;
    }

    if (cascade.triggered) {
      status = "halted";
      reason = `cascade breaker triggered: ${cascade.count} failing test runs`;
    }

    if (status === "halted") {
      await rollbackToRef(git, baselineRef);
    }

    const report = finalizeReport({
      status,
      reason,
      command,
      budget,
      budgetLimits: {
        maxFiles: config.maxFiles,
        maxLines: config.maxLines
      },
      filesTouched: scope.allowed,
      blockedPaths: scope.blocked,
      checkpoints: [checkpointLabel, baselineRef],
      cascadeCount: cascade.count,
      testTrajectory,
      startedAt,
      endedAt: new Date().toISOString()
    });

    const reportPath = writeReport(report);
    console.log(`Report written: ${reportPath}`);

    if (status === "halted") {
      process.exitCode = 2;
    }
  });

program
  .command("rollback")
  .description("Rollback repo state to a ref")
  .requiredOption("--to <ref>", "Git ref to rollback to")
  .action(async (options) => {
    const git = getGit();
    await ensureGitRepo(git);
    await rollbackToRef(git, options.to);
    console.log(`Rolled back to ${options.to}`);
  });

program.parseAsync(process.argv);
