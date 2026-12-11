import { test } from "node:test";
import assert from "node:assert/strict";
import { addEvent, decodeMany, decodeSession, defaultDials, encodeSession, newSession, pickOrder, recallOpen, stepOrder, summarise, lessonStatus } from "../prototype/session.ts";

const MIN = 60_000;
const DAY = 86_400_000;

test("touch-first and read-first orders differ only in where Explain sits", () => {
  assert.deepEqual(stepOrder("touch"), ["touch", "predict", "explain", "code", "recall"]);
  assert.deepEqual(stepOrder("read"), ["explain", "touch", "predict", "code", "recall"]);
});

test("the host can fix the order; otherwise a coin decides", () => {
  assert.equal(pickOrder("read", 0.1), "read");
  assert.equal(pickOrder(null, 0.2), "touch");
  assert.equal(pickOrder("junk", 0.9), "read");
});

test("dials start from the group", () => {
  assert.deepEqual(defaultDials("school"), { depth: "idea", task: "change" });
  assert.deepEqual(defaultDials("college"), { depth: "maths", task: "write" });
});

test("a whole session summarises, and recall opens only after the delay", () => {
  let s = newSession("fk2r", "  Kiwi ", "school", "touch", 0);
  assert.equal(s.nickname, "Kiwi");
  s = addEvent(s, { t: 0, k: "step", step: "touch" });
  s = addEvent(s, { t: 1 * MIN, k: "goal", id: "up" });
  s = addEvent(s, { t: 3 * MIN, k: "step", step: "predict" });
  s = addEvent(s, { t: 4 * MIN, k: "predict", id: "p1", picked: 0, right: true });
  s = addEvent(s, { t: 4.5 * MIN, k: "predict", id: "p3", picked: 0, right: false });
  s = addEvent(s, { t: 4.6 * MIN, k: "predict", id: "p3", picked: 2, right: true });
  s = addEvent(s, { t: 5 * MIN, k: "step", step: "explain" });
  s = addEvent(s, { t: 5.5 * MIN, k: "depth", depth: "idea" });
  s = addEvent(s, { t: 6 * MIN, k: "depth", depth: "maths" });
  for (const step of [1, 2, 3, 2]) s = addEvent(s, { t: 7 * MIN, k: "explainer", step });
  s = addEvent(s, { t: 8 * MIN, k: "step", step: "code" });
  s = addEvent(s, { t: 8 * MIN, k: "task", task: "change" });
  s = addEvent(s, { t: 9 * MIN, k: "run", passed: 2, total: 7 });
  s = addEvent(s, { t: 12 * MIN, k: "run", passed: 7, total: 7 });
  s = addEvent(s, { t: 12 * MIN, k: "solved", task: "change" });
  assert.equal(recallOpen(s, 2, 12 * MIN + DAY), false);
  assert.equal(recallOpen(s, 2, 12 * MIN + DAY, true), true);
  assert.equal(recallOpen(s, 2, 12 * MIN + 2 * DAY), true);
  for (const [i, id] of ["r1", "r2", "r3", "r4"].entries()) s = addEvent(s, { t: 12 * MIN + 2 * DAY, k: "recall", id, right: i !== 2, unsure: i === 2 });
  const sum = summarise(s);
  assert.deepEqual(sum.minutes, { touch: 3, predict: 2, explain: 3, code: 4 });
  assert.equal(sum.goals, 1);
  assert.equal(sum.predictionsRight, 1, "first pick counts");
  assert.equal(sum.predictionsTotal, 2);
  assert.deepEqual(sum.depths, ["idea", "maths"]);
  assert.equal(sum.explainerSteps, 3, "distinct steps");
  assert.equal(sum.runs, 2);
  assert.equal(sum.solved, true);
  assert.equal(sum.recallRight, 3);
  assert.equal(sum.recallUnsure, 1);
  assert.equal(sum.recallAfterDays, 2);
});

test("results codes round-trip, even with non-ASCII nicknames, and junk is ignored", () => {
  const s = addEvent(newSession("fk2r", "அனு ✓", "college", "read", 5), { t: 6, k: "step", step: "explain" });
  const code = encodeSession(s);
  assert.match(code, /^DJP0\.[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodeSession(code), s);
  assert.equal(decodeSession("DJP0.!!!"), null);
  assert.equal(decodeSession("hello"), null);
  assert.equal(decodeMany(`notes\n${code}\nmore ${code}`).length, 2);
});

test("lessonStatus tells new, started, code-done and finished lessons apart", () => {
  const base = newSession("ik2r", "learner", "school", "touch", 0);
  assert.equal(lessonStatus(null), "new");
  assert.equal(lessonStatus(base), "started");
  const solved = addEvent(base, { t: 5, k: "solved", task: "fix" });
  assert.equal(lessonStatus(solved), "solved");
  let s = solved;
  for (const id of ["r1", "r2", "r3", "r4"]) s = addEvent(s, { t: 9, k: "recall", id, right: true, unsure: false });
  assert.equal(lessonStatus(s), "done");
});
