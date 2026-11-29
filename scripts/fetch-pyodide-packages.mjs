// Downloads the Pyodide packages we self-host (lib/runner/pyodide-packages.json) into
// public/pyodide/, next to pyodide-lock.json, so `pyodide.loadPackage("numpy")` loads
// from our own origin. npm's pyodide package ships only the core, not the wheels.
// Runs after copy-assets.mjs (which recreates public/pyodide/) before `dev` and `build`.
//
//   - Source: the official Pyodide CDN for the exact pinned version, the same URL the
//     package's own loader defaults to (`cdnUrl` in node_modules/pyodide/pyodide.mjs:
//     https://cdn.jsdelivr.net/pyodide/v<version>/full/).
//   - File name and sha256 come from pyodide-lock.json; a mismatch always fails.
//   - Cached in node_modules/.cache/devjourney-pyodide/ (re-checked by sha256).
//   - Offline: logs one line and skips (tickets that need the package won't run on that
//     build), unless PYODIDE_PACKAGES_REQUIRED=1 (CI), which makes it fail instead.
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export function wheelUrl(version, fileName) {
  return `https://cdn.jsdelivr.net/pyodide/v${version}/full/${fileName}`;
}

/** The packages and their dependencies, in order, each once: { name, fileName, sha256 }. */
export function resolvePackages(lock, names) {
  const out = [];
  const seen = new Set();
  const queue = [...names];
  while (queue.length > 0) {
    const name = queue.shift();
    if (seen.has(name)) continue;
    seen.add(name);
    const pkg = lock.packages?.[name];
    if (!pkg) throw new Error(`${name} is not in pyodide-lock.json`);
    out.push({ name, fileName: pkg.file_name, sha256: pkg.sha256 });
    queue.push(...(pkg.depends ?? []));
  }
  return out;
}

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

function readIfValid(path, expected) {
  if (!existsSync(path)) return null;
  return sha256(readFileSync(path)) === expected;
}

/**
 * Fetch each package (and its dependencies) into `dest`. Resolves to { fetched, skipped }.
 * Rejects on a sha256 mismatch, and on a failed download when `required`.
 */
export async function fetchPackages({ names, dest, cacheDir, version, fetchImpl = fetch, log = console.log, required = false }) {
  const lock = JSON.parse(readFileSync(join(dest, "pyodide-lock.json"), "utf-8"));
  const fetched = [];
  const skipped = [];
  for (const pkg of resolvePackages(lock, names)) {
    const cached = join(cacheDir, pkg.fileName);
    if (!readIfValid(cached, pkg.sha256)) {
      const url = wheelUrl(version, pkg.fileName);
      let downloaded;
      try {
        const res = await fetchImpl(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        downloaded = Buffer.from(await res.arrayBuffer());
      } catch (err) {
        const why = `could not download ${pkg.name} from ${url} (${err?.message ?? err})`;
        if (required) throw new Error(`fetch-pyodide-packages: ${why}`);
        log(
          `fetch-pyodide-packages: skipped ${pkg.name}: ${why}. ` +
            `Offline build: tickets that declare \`packages: [${pkg.name}]\` will not run on it.`,
        );
        skipped.push(pkg.name);
        continue;
      }
      const got = sha256(downloaded);
      if (got !== pkg.sha256) {
        throw new Error(
          `fetch-pyodide-packages: sha256 mismatch for ${pkg.name} (${pkg.fileName}): ` +
            `expected ${pkg.sha256} from pyodide-lock.json, got ${got}`,
        );
      }
      mkdirSync(cacheDir, { recursive: true });
      writeFileSync(`${cached}.tmp`, downloaded);
      renameSync(`${cached}.tmp`, cached);
      log(`fetch-pyodide-packages: downloaded ${pkg.fileName} (${downloaded.length} bytes, sha256 ok)`);
    }
    copyFileSync(cached, join(dest, pkg.fileName));
    log(`fetch-pyodide-packages: public/pyodide/${pkg.fileName}`);
    fetched.push(pkg.name);
  }
  return { fetched, skipped };
}

// ---------- command line ----------
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const { packages } = JSON.parse(readFileSync(join(root, "lib", "runner", "pyodide-packages.json"), "utf-8"));
  const { version } = JSON.parse(readFileSync(join(root, "node_modules", "pyodide", "package.json"), "utf-8"));
  try {
    await fetchPackages({
      names: packages,
      dest: join(root, "public", "pyodide"),
      cacheDir: join(root, "node_modules", ".cache", "devjourney-pyodide"),
      version,
      required: process.env.PYODIDE_PACKAGES_REQUIRED === "1",
    });
  } catch (err) {
    console.error(String(err?.message ?? err));
    process.exit(1);
  }
}
