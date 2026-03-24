import { describe, expect, test } from "vitest";
import { evaluateScope } from "../src/scope.js";
describe("scope", () => {
    test("blocks deny paths and out-of-scope files", () => {
        const result = evaluateScope(["src/index.ts", "node_modules/a.js", "README.md"], {
            allowed: ["src/**"],
            deny: ["node_modules/**"],
            maxFiles: 5,
            maxLines: 100,
            cascadeThreshold: 3,
            testCommand: "npm test",
            checkpointPrefix: "agent-blast-radius"
        });
        expect(result.allowed).toEqual(["src/index.ts"]);
        expect(result.blocked).toContain("node_modules/a.js");
        expect(result.blocked).toContain("README.md");
    });
});
