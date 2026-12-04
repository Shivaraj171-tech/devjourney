import assert from "node:assert/strict";
import { test } from "node:test";
import { deckStats, grade, parseDeckSaved, sessionQueue, type DeckSaved } from "../game/flashcards.ts";
import { sentences } from "../game/podcast.ts";

const cards = Array.from({ length: 14 }, (_, i) => ({ id: `c${i}` }));

test("a known card moves up a box and waits longer; a missed one comes back tomorrow", () => {
  const a = grade(undefined, true, "2026-12-04");
  assert.deepEqual(a, { box: 1, due: "2026-12-05", seen: 1, lastKnew: true });
  const b = grade(a, true, "2026-12-05");
  assert.equal(b.box, 2);
  assert.equal(b.due, "2026-12-08");
  const c = grade(grade(b, true, "2026-12-08"), true, "2026-12-15");
  assert.equal(c.box, 4);
  assert.equal(c.due, "2026-12-29");
  assert.equal(grade(c, true, "2026-12-29").box, 4, "box 4 is the top");
  const miss = grade(c, false, "2026-12-29");
  assert.deepEqual(miss, { box: 1, due: "2026-12-30", seen: 5, lastKnew: false });
});

test("the queue: due cards first (most overdue first), then at most 10 new ones", () => {
  const saved: DeckSaved = {
    c3: { box: 2, due: "2026-12-04", seen: 2, lastKnew: true },
    c5: { box: 1, due: "2026-12-01", seen: 1, lastKnew: false },
    c7: { box: 3, due: "2026-12-20", seen: 3, lastKnew: true },
  };
  const q = sessionQueue(cards, saved, "2026-12-04");
  assert.deepEqual(q.slice(0, 2).map((c) => c.id), ["c5", "c3"]);
  assert.equal(q.length, 12);
  assert.ok(!q.some((c) => c.id === "c7"));
  const s = deckStats(cards, saved, "2026-12-04");
  assert.deepEqual(s, { total: 14, fresh: 11, due: 2, learning: 2, known: 1, nextDue: "2026-12-20" });
});

test("saved cards: junk is dropped, boxes are clamped", () => {
  assert.deepEqual(parseDeckSaved("not json"), {});
  assert.deepEqual(parseDeckSaved("[1]"), {});
  const s = parseDeckSaved(JSON.stringify({ a: { box: 9, due: "2026-12-04", seen: 3, lastKnew: true }, b: { box: 1, due: "tomorrow" }, c: null }));
  assert.deepEqual(Object.keys(s), ["a"]);
  assert.equal(s.a.box, 4);
});

test("podcast lines are spoken a sentence at a time", () => {
  assert.deepEqual(sentences("Read it how? Column one is x. Done."), ["Read it how?", "Column one is x.", "Done."]);
  assert.deepEqual(sentences("It is zero point nine metres."), ["It is zero point nine metres."]);
  assert.deepEqual(sentences("  "), []);
});
