import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fetchPackages, resolvePackages, wheelUrl } from "../../scripts/fetch-pyodide-packages.mjs";

const sha = (data: Uint8Array | string) => createHash("sha256").update(data).digest("hex");
const WHEEL = "numpy-2.4.6-cp314-cp314-pyemscripten_2026_0_wasm32.whl";
const BYTES = new TextEncoder().encode("pretend wheel");

function lock(packages: Record<string, { file_name: string; sha256: string; depends?: string[] }>) {
  return { info: { version: "314.0.8" }, packages: Object.fromEntries(Object.entries(packages).map(([k, v]) => [k, { depends: [], ...v }])) };
}

/** public/pyodide with a lock file, and a cache folder, in a temp dir. */
function dirs(lockJson: object) {
  const root = mkdtempSync(join(tmpdir(), "dj-pkgs-"));
  const dest = join(root, "public", "pyodide");
  mkdirSync(dest, { recursive: true });
  writeFileSync(join(dest, "pyodide-lock.json"), JSON.stringify(lockJson));
  return { dest, cacheDir: join(root, "cache") };
}

const okFetch = (body: Uint8Array) => async () => new Response(body);

test("wheelUrl: the official Pyodide CDN path for the pinned version (the default cdnUrl in pyodide.mjs)", () => {
  assert.equal(wheelUrl("314.0.8", WHEEL), `https://cdn.jsdelivr.net/pyodide/v314.0.8/full/${WHEEL}`);
});

test("resolvePackages: takes file name and sha256 from the lock file, dependencies included, once each", () => {
  const l = lock({
    numpy: { file_name: WHEEL, sha256: "aa" },
    scipy: { file_name: "scipy.whl", sha256: "bb", depends: ["numpy", "openblas"] },
    openblas: { file_name: "openblas.zip", sha256: "cc", depends: [] },
  });
  assert.deepEqual(
    resolvePackages(l, ["scipy", "numpy"]).map((p) => p.name),
    ["scipy", "numpy", "openblas"],
  );
  assert.deepEqual(resolvePackages(l, ["numpy"]), [{ name: "numpy", fileName: WHEEL, sha256: "aa" }]);
  assert.throws(() => resolvePackages(l, ["pandas"]), /pandas is not in pyodide-lock\.json/);
});

test("the real lock file: numpy 2.4.6 is listed with the wheel name we expect", () => {
  const real = JSON.parse(readFileSync(join(process.cwd(), "node_modules", "pyodide", "pyodide-lock.json"), "utf-8"));
  const [numpy] = resolvePackages(real, ["numpy"]);
  assert.equal(numpy.fileName, WHEEL);
  assert.match(numpy.sha256, /^[0-9a-f]{64}$/);
});

test("fetchPackages: downloads, checks the sha256 and writes the wheel next to the lock file", async () => {
  const { dest, cacheDir } = dirs(lock({ numpy: { file_name: WHEEL, sha256: sha(BYTES) } }));
  const urls: string[] = [];
  const res = await fetchPackages({
    names: ["numpy"], dest, cacheDir, version: "314.0.8", log: () => {},
    fetchImpl: async (url: string) => { urls.push(url); return new Response(BYTES); },
  });
  assert.deepEqual(res, { fetched: ["numpy"], skipped: [] });
  assert.deepEqual(urls, [wheelUrl("314.0.8", WHEEL)]);
  assert.equal(sha(readFileSync(join(dest, WHEEL))), sha(BYTES));
});

test("fetchPackages: a cached wheel with the right sha256 is reused without the network", async () => {
  const { dest, cacheDir } = dirs(lock({ numpy: { file_name: WHEEL, sha256: sha(BYTES) } }));
  await fetchPackages({ names: ["numpy"], dest, cacheDir, version: "314.0.8", log: () => {}, fetchImpl: okFetch(BYTES) });
  const res = await fetchPackages({
    names: ["numpy"], dest, cacheDir, version: "314.0.8", log: () => {},
    fetchImpl: async () => { throw new Error("network used"); },
  });
  assert.deepEqual(res.fetched, ["numpy"]);
  assert.ok(existsSync(join(dest, WHEEL)));
});

test("fetchPackages: a wrong sha256 always fails and writes nothing", async () => {
  const { dest, cacheDir } = dirs(lock({ numpy: { file_name: WHEEL, sha256: sha("something else") } }));
  await assert.rejects(
    fetchPackages({ names: ["numpy"], dest, cacheDir, version: "314.0.8", log: () => {}, fetchImpl: okFetch(BYTES) }),
    /sha256 mismatch for numpy/,
  );
  assert.ok(!existsSync(join(dest, WHEEL)));
});

test("fetchPackages: offline, it skips with one clear log line (or fails when required)", async () => {
  const { dest, cacheDir } = dirs(lock({ numpy: { file_name: WHEEL, sha256: sha(BYTES) } }));
  const lines: string[] = [];
  const offline = async () => { throw new TypeError("fetch failed"); };
  const res = await fetchPackages({ names: ["numpy"], dest, cacheDir, version: "314.0.8", log: (l: string) => lines.push(l), fetchImpl: offline });
  assert.deepEqual(res, { fetched: [], skipped: ["numpy"] });
  assert.ok(!existsSync(join(dest, WHEEL)));
  assert.ok(lines.some((l) => /skipped numpy/.test(l) && /tickets that declare `packages: \[numpy\]` will not run/.test(l)), lines.join("\n"));

  await assert.rejects(
    fetchPackages({ names: ["numpy"], dest, cacheDir, version: "314.0.8", log: () => {}, fetchImpl: offline, required: true }),
    /could not download numpy/,
  );
});

test("fetchPackages: an HTTP error counts as unavailable, not as a good download", async () => {
  const { dest, cacheDir } = dirs(lock({ numpy: { file_name: WHEEL, sha256: sha(BYTES) } }));
  const res = await fetchPackages({
    names: ["numpy"], dest, cacheDir, version: "314.0.8", log: () => {},
    fetchImpl: async () => new Response("blocked", { status: 403 }),
  });
  assert.deepEqual(res.skipped, ["numpy"]);
});
