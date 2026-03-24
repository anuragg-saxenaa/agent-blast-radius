import fs from "node:fs";
import path from "node:path";
import { GuardConfig } from "./types.js";

export const DEFAULT_DENY = [
  "node_modules/**",
  "vendor/**",
  "**/package-lock.json",
  "**/pnpm-lock.yaml",
  "**/yarn.lock"
];

export const DEFAULT_CONFIG: GuardConfig = {
  allowed: ["**/*"],
  deny: DEFAULT_DENY,
  maxFiles: 20,
  maxLines: 500,
  cascadeThreshold: 3,
  testCommand: "npm test --silent",
  checkpointPrefix: "agent-blast-radius"
};

export function resolveConfigPath(configPath?: string): string {
  if (configPath) {
    return path.resolve(process.cwd(), configPath);
  }
  return path.resolve(process.cwd(), ".agent-blast-radius.json");
}

export function loadConfig(configPath?: string): GuardConfig {
  const resolved = resolveConfigPath(configPath);

  if (!fs.existsSync(resolved)) {
    return { ...DEFAULT_CONFIG };
  }

  const raw = fs.readFileSync(resolved, "utf8");
  const parsed = JSON.parse(raw) as Partial<GuardConfig>;

  return {
    ...DEFAULT_CONFIG,
    ...parsed,
    allowed: parsed.allowed ?? DEFAULT_CONFIG.allowed,
    deny: parsed.deny ?? DEFAULT_CONFIG.deny
  };
}

export function saveDefaultConfig(configPath?: string): string {
  const resolved = resolveConfigPath(configPath);
  if (!fs.existsSync(resolved)) {
    fs.writeFileSync(resolved, JSON.stringify(DEFAULT_CONFIG, null, 2));
  }
  return resolved;
}
