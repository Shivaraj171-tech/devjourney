import assert from "node:assert/strict";
import { test } from "node:test";
import { loadingView } from "../runner/loadProgress.ts";

test("loadingView: stages move forward and the percentage never goes back", () => {
  const seq = [
    loadingView(null),
    loadingView({ stage: "waiting" }),
    loadingView({ stage: "download", filesDone: 0, filesTotal: 4 }),
    loadingView({ stage: "download", filesDone: 2, filesTotal: 4 }),
    loadingView({ stage: "download", filesDone: 4, filesTotal: 4 }),
    loadingView({ stage: "checker" }),
  ];
  for (let i = 1; i < seq.length; i++) assert.ok(seq[i].percent >= seq[i - 1].percent, `step ${i}`);
  assert.ok(seq.every((v) => v.percent > 0 && v.percent < 100));
});

test("loadingView: a ticket's packages load last and are named", () => {
  const checker = loadingView({ stage: "checker" });
  const pkgs = loadingView({ stage: "packages", names: ["numpy"] });
  assert.match(pkgs.label, /Loading numpy/);
  assert.ok(pkgs.percent > checker.percent && pkgs.percent < 100);
  assert.equal(pkgs.step, pkgs.steps);
});

test("loadingView: says what is happening in plain words", () => {
  assert.match(loadingView({ stage: "download", filesDone: 1, filesTotal: 4 }).label, /Downloading Python \(1 of 4 files\)/);
  assert.match(loadingView({ stage: "download", filesDone: 4, filesTotal: 4 }).label, /Starting Python/);
  assert.match(loadingView({ stage: "checker" }).label, /Loading the checks/);
  // Never more files done than exist.
  assert.match(loadingView({ stage: "download", filesDone: 9, filesTotal: 4 }).label, /Starting Python/);
});
