import assert from "node:assert/strict";
import { test } from "node:test";
import { budgetMinutes, clock, marksFor, parseSheetSaved, summary } from "../game/derivations.ts";

const rubric = [
  { text: "K", marks: 2 },
  { text: "P", marks: 1 },
  { text: "tau", marks: 3 },
];

test("marksFor adds the ticked lines once each, ignoring nonsense indices", () => {
  assert.equal(marksFor(rubric, []), 0);
  assert.equal(marksFor(rubric, [0, 2]), 5);
  assert.equal(marksFor(rubric, [0, 0, 9, -1]), 2);
});

test("budget: 4.5 minutes a mark, as on a 3-hour, 40-mark paper", () => {
  assert.equal(budgetMinutes(10), 45);
  assert.equal(budgetMinutes(5), 23);
});

test("summary keeps the best and the latest try", () => {
  assert.equal(summary(undefined), null);
  const a = (got: number) => ({ at: "2026-12-07", got, total: 10, ticked: [], seconds: 60 });
  assert.deepEqual(summary([a(4), a(9), a(7)]), { tries: 3, best: 9, latest: 7, total: 10 });
});

test("clock and saved data survive bad input", () => {
  assert.equal(clock(0), "0:00");
  assert.equal(clock(605.9), "10:05");
  assert.deepEqual(parseSheetSaved(null), {});
  assert.deepEqual(parseSheetSaved("not json"), {});
  assert.deepEqual(parseSheetSaved('{"q":[{"at":"x","got":1,"total":2,"ticked":[0],"seconds":3},{"got":"bad"}],"r":5}'), {
    q: [{ at: "x", got: 1, total: 2, ticked: [0], seconds: 3 }],
  });
});
