// Self-hosted Pyodide packages (ticket.yaml `packages`, scripts/fetch-pyodide-packages.mjs).
// Drives the real runner worker: { type: "load" } must load numpy from our own origin
// (public/pyodide/), and a run can then import it. On an offline build the wheel is
// missing, so the worker must say so clearly instead (PYODIDE_PACKAGES_REQUIRED=1, as in
// CI, makes a missing wheel a failure instead of that check).
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const OUT = join(__dirname, "..", "out", "pyodide");
const lock = JSON.parse(readFileSync(join(OUT, "pyodide-lock.json"), "utf-8"));
const wheel: string = lock.packages.numpy.file_name;
const shipped = existsSync(join(OUT, wheel));

type WorkerAnswer = { type: string; message?: string; result?: { passed: boolean; results: { name: string; passed: boolean; message?: string }[] } };

/** Start the runner worker, send `load`, then (if it loaded) one `run`; return every reply. */
async function loadAndRun(page: import("@playwright/test").Page, files: Record<string, string>, tests: Record<string, string>) {
  return page.evaluate(
    ({ files, tests }) =>
      new Promise<WorkerAnswer[]>((resolve) => {
        const replies: WorkerAnswer[] = [];
        const worker = new Worker("/runner-worker.js", { type: "module" });
        const done = () => {
          worker.terminate();
          resolve(replies);
        };
        setTimeout(done, 110_000);
        worker.onmessage = (e: MessageEvent<WorkerAnswer>) => {
          const msg = e.data;
          if (msg.type === "progress") return;
          replies.push(msg);
          if (msg.type === "ready") worker.postMessage({ type: "load", packages: ["numpy"] });
          else if (msg.type === "loaded") worker.postMessage({ type: "run", id: 1, files, tests });
          else done();
        };
      }),
    { files, tests },
  );
}

test("numpy loads from our own origin when a ticket declares it", async ({ page }) => {
  test.setTimeout(150_000);
  if (!shipped && process.env.PYODIDE_PACKAGES_REQUIRED !== "1") {
    test.info().annotations.push({ type: "skipped-check", description: `${wheel} not in out/pyodide (offline build): checked the error path instead` });
  }
  const external: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("http://127.0.0.1")) external.push(r.url());
  });
  await page.goto("/");

  const replies = await loadAndRun(
    page,
    { "calc.py": "import numpy as np\n\ndef total(xs):\n    return float(np.sum(np.array(xs)))\n" },
    { "test_calc.py": "from calc import total\n\ndef test_total():\n    assert total([1, 2, 3.5]) == 6.5\n" },
  );
  const types = replies.map((r) => r.type);
  if (shipped || process.env.PYODIDE_PACKAGES_REQUIRED === "1") {
    expect(types, JSON.stringify(replies)).toEqual(["ready", "loaded", "result"]);
    expect(replies[2].result?.passed, JSON.stringify(replies[2])).toBe(true);
  } else {
    expect(types).toEqual(["ready", "error"]);
    expect(replies[1].message).toMatch(/Python couldn't load numpy/);
  }
  // Never the CDN: the wheel comes from our origin or not at all.
  expect(external).toEqual([]);
});
