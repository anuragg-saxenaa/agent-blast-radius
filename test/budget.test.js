import { describe, expect, test } from "vitest";
import { calculateBudget, exceedsBudget } from "../src/budget.js";
describe("budget", () => {
    test("calculates budget totals", () => {
        const budget = calculateBudget([
            { file: "a.ts", added: 10, removed: 4 },
            { file: "b.ts", added: 2, removed: 1 }
        ]);
        expect(budget.filesTouched).toBe(2);
        expect(budget.linesAdded).toBe(12);
        expect(budget.linesRemoved).toBe(5);
        expect(budget.totalLineDelta).toBe(17);
    });
    test("flags exceeded thresholds", () => {
        const result = exceedsBudget({ filesTouched: 4, linesAdded: 15, linesRemoved: 10, totalLineDelta: 25 }, { maxFiles: 3, maxLines: 20 });
        expect(result.exceeded).toBe(true);
        expect(result.reasons.join(" ")).toContain("files touched");
        expect(result.reasons.join(" ")).toContain("line delta");
    });
});
