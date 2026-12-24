import assert from "node:assert/strict";
import { test } from "node:test";
import { backupFileJson, encodeBackupCode, readBackupText } from "../progress/backup.ts";
import { clearExtras, EXTRA_PREFIXES, parseExtras, readExtras, replaceExtras } from "../progress/extras.ts";
import { deckKey } from "../game/flashcards.ts";
import { sheetKey } from "../game/derivations.ts";
import { mockKey } from "../game/mockSaved.ts";
import { walkKey } from "../game/walkthroughSaved.ts";
import { codeKey, parseSavedCode, parseSession, storageKey } from "../prototype/session.ts";
import type { Progress } from "../progress/store";

const NOW = new Date("2026-12-24T12:00:00.000Z");
const PROGRESS: Progress = { version: 1, playerName: "Ana", startedAt: NOW.toISOString(), activeDays: [], tickets: {} };

/** A small localStorage: throws like a full one when it would hold more than `room` characters. */
function memory(start: Record<string, string>, room = Infinity) {
  const m = new Map(Object.entries(start));
  const size = () => [...m.values()].reduce((n, v) => n + v.length, 0);
  return {
    get length() {
      return m.size;
    },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    removeItem: (k: string) => void m.delete(k),
    setItem: (k: string, v: string) => {
      if (size() - (m.get(k)?.length ?? 0) + v.length > room) throw new Error("QuotaExceededError");
      m.set(k, v);
    },
    all: () => Object.fromEntries(m),
  };
}

test("every feature that saves beside the progress record is covered", () => {
  for (const key of [storageKey("fk2r"), storageKey("ik2r"), codeKey("fk2r"), walkKey("s49-t01"), mockKey("mock-1"), deckKey("manipulators"), sheetKey("lagrange"), "devjourney.lesson.s41-t01"]) {
    assert.ok(EXTRA_PREFIXES.some((p) => key.startsWith(p)), key);
  }
});

test("read and clear touch the learner's work only", () => {
  const s = memory({ "devjourney.cards.a": "1", "devjourney:theme": "dark", "devjourney:progress:v1": "{}", other: "x" });
  assert.deepEqual(readExtras(s), { "devjourney.cards.a": "1" });
  clearExtras(s);
  assert.deepEqual(s.all(), { "devjourney:theme": "dark", "devjourney:progress:v1": "{}", other: "x" });
});

test("a restore that doesn't fit puts the old work back", () => {
  const s = memory({ "devjourney.cards.a": "old" }, 6);
  assert.equal(replaceExtras(s, { "devjourney.cards.b": "1234", "devjourney.cards.c": "5678" }), false);
  assert.deepEqual(s.all(), { "devjourney.cards.a": "old" });
  assert.equal(replaceExtras(s, { "devjourney.cards.b": "1234" }), true);
  assert.deepEqual(s.all(), { "devjourney.cards.b": "1234" });
});

test("a backup carries the extras as a file and as a code, and an old backup has none", async () => {
  const extras = { [codeKey("fk2r")]: '{"fix":"x = 1"}' };
  for (const text of [backupFileJson(PROGRESS, NOW, extras), await encodeBackupCode(PROGRESS, NOW, { extras })]) {
    const back = await readBackupText(text);
    assert.ok(back.ok);
    assert.deepEqual(back.extras, extras);
  }
  const old = await readBackupText(backupFileJson(PROGRESS, NOW));
  assert.ok(old.ok);
  assert.equal(old.extras, null);
});

test("a backup can't write other keys, and an edited one is refused", async () => {
  assert.deepEqual(parseExtras({ "devjourney.cards.a": "1", "someone-elses-key": "x" }), { "devjourney.cards.a": "1" });
  assert.equal(parseExtras({ "devjourney.cards.a": 1 }), null);
  const edited = backupFileJson(PROGRESS, NOW, { "devjourney.cards.a": "1234" }).replace("1234", "9999");
  assert.equal((await readBackupText(edited)).ok, false);
});

test("Level 1: damaged saves read as nothing saved", () => {
  assert.equal(parseSession("{oops"), null);
  assert.equal(parseSession('{"v":1,"lesson":"fk2r"}'), null); // no events
  assert.deepEqual(parseSavedCode('{"fix":"a","write":3,"other":"b"}'), { fix: "a" });
  assert.deepEqual(parseSavedCode("null"), {});
});
