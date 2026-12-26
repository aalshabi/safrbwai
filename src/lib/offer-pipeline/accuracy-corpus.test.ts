import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { runOfferPipeline } from "./pipeline";
import cases from "../../../corpus/synthetic.json";

const fields = ["travellers", "accommodation", "flight", "transfers", "nights", "board", "totalPrice"] as const;
type Field = (typeof fields)[number];
function matches(actual: unknown, expected: unknown): boolean {
  if (expected && typeof expected === "object") {
    return !!actual && typeof actual === "object" && Object.entries(expected).every(([key, value]) => matches((actual as Record<string, unknown>)[key], value));
  }
  return actual === expected;
}

describe("labelled offer accuracy corpus", () => {
  it("writes measured per-field precision and recall", async () => {
    const counts = Object.fromEntries(fields.map((field) => [field, { tp: 0, fp: 0, fn: 0 }])) as Record<Field, { tp: number; fp: number; fn: number }>;
    for (const item of cases) {
      const result = await runOfferPipeline({ type: "text", text: item.text });
      expect(result.status).toBe("ok");
      if (result.status !== "ok") continue;
      const shown = new Map(result.analysis.confirmedFacts.map(({ key, value }) => [key, value]));
      for (const field of fields) {
        if (!(field in item.expected)) continue;
        const expected = (item.expected as Partial<Record<Field, unknown>>)[field];
        const actual = shown.get(field);
        if (expected === null) { if (actual !== undefined) counts[field].fp++; }
        else if (matches(actual, expected)) counts[field].tp++;
        else { counts[field].fn++; if (actual !== undefined) counts[field].fp++; }
      }
    }
    const metrics = Object.fromEntries(fields.map((field) => {
      const { tp, fp, fn } = counts[field];
      return [field, { ...counts[field], precision: tp + fp ? tp / (tp + fp) : null, recall: tp + fn ? tp / (tp + fn) : null }];
    }));
    const report = { measuredAt: new Date().toISOString(), corpusSize: cases.length, syntheticCount: cases.filter(({ synthetic }) => synthetic).length, realCount: cases.filter(({ synthetic }) => !synthetic).length, metrics };
    if (process.env.ACCURACY_REPORT !== "1") return;
    const path = resolve("corpus/report.json");
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, JSON.stringify(report, null, 2) + "\n");
    writeFileSync(resolve("corpus/report.md"), ["# Offer analyser accuracy", "", `Measured: ${report.measuredAt}`, `Cases: ${report.corpusSize} (${report.syntheticCount} synthetic, ${report.realCount} real)`, "", "| Field | Precision | Recall | TP | FP | FN |", "| --- | ---: | ---: | ---: | ---: | ---: |", ...fields.map((field) => { const m = metrics[field] as { precision: number | null; recall: number | null; tp: number; fp: number; fn: number }; return `| ${field} | ${m.precision === null ? "n/a" : m.precision.toFixed(2)} | ${m.recall === null ? "n/a" : m.recall.toFixed(2)} | ${m.tp} | ${m.fp} | ${m.fn} |`; }), ""].join("\n"));
  });
});
