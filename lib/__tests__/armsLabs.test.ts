import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { parseLabs } from "../arms/labs.ts";

test("every laptop lab in the catalog is found, in order, and its folder exists", () => {
  const root = new URL("../../labs/manipulators/", import.meta.url);
  const catalog = readFileSync(new URL("catalog.py", root), "utf-8");
  const labs = parseLabs(catalog);
  assert.equal(labs.length, catalog.match(/^ {4}Lab\(/gm)!.length);
  assert.deepEqual(labs.map((l) => l.number), labs.map((_, i) => i + 1));
  assert.ok(labs.every((l) => existsSync(new URL(`${l.folder}/README.md`, root))));
  assert.equal(labs.filter((l) => l.mujoco).length, catalog.match(/needs_mujoco=True\)/g)!.length);
});
