import { spawnSync } from "node:child_process";

const result = spawnSync(process.execPath, ["node_modules/vitest/vitest.mjs", "run", "src/lib/offer-pipeline/accuracy-corpus.test.ts"], {
  stdio: "inherit",
  env: { ...process.env, ACCURACY_REPORT: "1" },
});
process.exit(result.status ?? 1);
