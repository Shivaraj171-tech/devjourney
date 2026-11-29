import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { checkOutFresh, newestSource } from "../../e2e/freshness.ts";

/** A tiny repo: app/page.tsx, content/a.yaml, out/index.html, each with a chosen mtime (seconds). */
function repo(times: Record<string, number>): string {
  const root = mkdtempSync(join(tmpdir(), "dj-fresh-"));
  for (const [rel, secs] of Object.entries(times)) {
    const full = join(root, rel);
    mkdirSync(join(full, ".."), { recursive: true });
    writeFileSync(full, "x");
    utimesSync(full, secs, secs);
  }
  return root;
}

test("newestSource: the most recently changed file under the source paths", () => {
  const root = repo({ "app/page.tsx": 100, "content/seasons/a.yaml": 300, "lib/x.ts": 200 });
  const newest = newestSource(root);
  assert.equal(newest?.path, "content/seasons/a.yaml");
  assert.equal(Math.round(newest!.mtimeMs / 1000), 300);
});

test("newestSource: generated and test-only files don't count", () => {
  const root = repo({
    "app/page.tsx": 100,
    "public/pyodide/pyodide.asm.wasm": 900,
    "public/monaco/vs/loader.js": 900,
    "public/runner/test_runner.py": 900,
    "public/sw.js": 900,
    "lib/__tests__/x.test.ts": 900,
    "content/seasons/t/__pycache__/x.pyc": 900,
  });
  assert.equal(newestSource(root)?.path, "app/page.tsx");
});

test("checkOutFresh: out/ newer than every source is fresh", () => {
  const root = repo({ "app/page.tsx": 100, "content/a.yaml": 200, "out/index.html": 300 });
  assert.deepEqual(checkOutFresh(root), { ok: true });
});

test("checkOutFresh: a source changed after the build fails with a clear message", () => {
  const root = repo({ "app/page.tsx": 100, "content/a.yaml": 400, "out/index.html": 300 });
  const res = checkOutFresh(root);
  assert.equal(res.ok, false);
  assert.ok(!res.ok);
  assert.match(res.message, /out\/ is older than content\/a\.yaml/);
  assert.match(res.message, /npm run build/);
  assert.match(res.message, /E2E_ALLOW_STALE_OUT=1/);
});

test("checkOutFresh: no out/ at all says to build", () => {
  const root = repo({ "app/page.tsx": 100 });
  const res = checkOutFresh(root);
  assert.ok(!res.ok);
  assert.match(res.message, /no out\/index\.html/);
  assert.match(res.message, /npm run build/);
});

test("checkOutFresh: the override lets a stale out/ through", () => {
  const root = repo({ "app/page.tsx": 400, "out/index.html": 300 });
  assert.deepEqual(checkOutFresh(root, { allowStale: true }), { ok: true, warning: checkOutFreshMessage(root) });
});

function checkOutFreshMessage(root: string): string {
  const res = checkOutFresh(root);
  return res.ok ? "" : res.message;
}
