# agent-blast-radius

A TypeScript CLI that constrains AI coding agent blast radius at the git/file scope level.

## MVP features

- Scope lock with allow/deny globs
- Change budget guard (files + line delta)
- Dependency fence defaults (`node_modules`, lockfiles, `vendor`)
- Checkpoint + rollback (`git tag` checkpoint + hard reset on halt)
- Cascade breaker using test trajectory threshold
- Session report (`.agent-blast-radius/blast-radius-report.md` + JSON)

## Install

```bash
npm install
npm run build
npm link
```

## Usage

```bash
# bootstrap default config
agent-blast-radius init

# wrap a coding command
agent-blast-radius wrap --cmd "npm run build"

# rollback manually
agent-blast-radius rollback --to <git-ref>
```

## Config

Generated file: `.agent-blast-radius.json`

```json
{
  "allowed": ["**/*"],
  "deny": [
    "node_modules/**",
    "vendor/**",
    "**/package-lock.json",
    "**/pnpm-lock.yaml",
    "**/yarn.lock"
  ],
  "maxFiles": 20,
  "maxLines": 500,
  "cascadeThreshold": 3,
  "testCommand": "npm test --silent",
  "checkpointPrefix": "agent-blast-radius"
}
```

## Notes

- Works in any git repository.
- If guardrails trigger, it rolls back to pre-run `HEAD` and exits with code `2`.
- Designed as a wrapper around coding-agent commands (`claude`, `codex`, etc).
