import assert from "node:assert/strict";
import { test } from "node:test";
import { EXTRA_PREFIXES } from "../progress/extras.ts";
import { parseSavedProject, PLAYGROUND_KEY, playTest, projectKey } from "../projects/saved.ts";

test("backup and reset cover projects and the playground", () => {
  for (const key of [projectKey("whole-job"), PLAYGROUND_KEY]) assert.ok(EXTRA_PREFIXES.some((p) => key.startsWith(p)), key);
});

test("a saved project survives a round trip, and damaged ones are ignored", () => {
  const saved = { code: "x = 1", solved: true, hints: 2 };
  assert.deepEqual(parseSavedProject(JSON.stringify(saved)), saved);
  assert.deepEqual(parseSavedProject('{"code":"","hints":-3}'), { code: "", solved: false, hints: 0 });
  for (const bad of [null, "", "{", "null", "[]", '{"code":5}']) assert.equal(parseSavedProject(bad), null, String(bad));
});

test("a program runs by importing its file", () => {
  assert.match(playTest("solver.py")["test_play.py"], /^def test_your_program\(\):\n {4}import solver\n$/);
});
