// Writes public/third-party-licences.txt: the licence of every work by others that the site sends
// to a learner's browser. Runs after copy-assets.mjs, before `npm run dev` and `npm run build`, and
// stops the build if a licence can't be found.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// npm packages whose code or files reach the browser. Build tools are not in the list.
export const PACKAGES = [
  "next",
  "react",
  "react-dom",
  "scheduler",
  "@swc/helpers",
  "@monaco-editor/react",
  "@monaco-editor/loader",
  "state-local",
  "monaco-editor",
  "@fontsource-variable/geologica",
  "pyodide",
];

// Pyodide's npm package has no licence file, so this says what it is and where its source is.
const PYODIDE = `Pyodide is under the Mozilla Public License 2.0: https://mozilla.org/MPL/2.0/
Its source code: https://github.com/pyodide/pyodide

It contains Python, under the Python Software Foundation License:
https://docs.python.org/3/license.html

numpy, when a lesson uses it, comes as Pyodide's own package file (.whl), which has numpy's
licence inside. Its source code: https://github.com/numpy/numpy`;

const read = (path) => readFileSync(path, "utf-8").replace(/\r\n/g, "\n").trim();

export function licenceText(folder, name) {
  if (name === "pyodide") return PYODIDE;
  const files = readdirSync(folder).filter((f) => /^(licen[cs]e|notice|thirdpartynotices)(\.(md|txt))?$/i.test(f)).sort();
  if (!files.some((f) => /^licen[cs]e/i.test(f))) throw new Error(`third-party-licences: no licence file in ${folder}`);
  return files.map((f) => read(join(folder, f))).join("\n\n");
}

/** The notice at the top of a file we ported, without its comment marks. */
export function headerNotice(source) {
  const lines = [];
  for (const line of source.split(/\r?\n/)) {
    if (!line.startsWith("//")) break;
    lines.push(line.replace(/^\/\/ ?/, ""));
  }
  if (!lines.some((l) => /copyright/i.test(l))) throw new Error("third-party-licences: the ported file lost its copyright notice");
  return lines.join("\n").trim();
}

export function buildNotices() {
  const parts = PACKAGES.map((name) => {
    const folder = join(root, "node_modules", name);
    if (!existsSync(folder)) throw new Error(`third-party-licences: ${name} is not installed`);
    const pkg = JSON.parse(readFileSync(join(folder, "package.json"), "utf-8"));
    return [`${name} ${pkg.version} (${pkg.license})`, licenceText(folder, name)];
  });
  parts.push(["Anatomy kit, isometric drawing helpers (MIT)", headerNotice(readFileSync(join(root, "lib", "lab", "iso.ts"), "utf-8"))]);
  const line = "=".repeat(78);
  return `DevJourney uses these works by others. Each keeps its own licence.
DevJourney's own licences: https://github.com/Shivaraj171-tech/devjourney#licence

${parts.map(([title, text]) => `${line}\n${title}\n${line}\n\n${text}\n`).join("\n")}`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(join(root, "public", "third-party-licences.txt"), buildNotices());
  console.log("wrote public/third-party-licences.txt");
}
