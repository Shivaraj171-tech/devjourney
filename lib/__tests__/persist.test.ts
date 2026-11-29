import assert from "node:assert/strict";
import { mock, test } from "node:test";
import {
  createDebouncer,
  openSave,
  PROGRESS_KEY,
  readUnreadableCopy,
  saveErrorKind,
  UNREADABLE_KEY,
  unreadableFileName,
  writeSave,
  type StorageLike,
} from "../progress/persist.ts";

const NOW = new Date("2026-11-29T10:00:00.000Z");

/** In-memory localStorage; `failOn` makes setItem throw for matching keys. */
function memory(init: Record<string, string> = {}, failOn?: (key: string) => Error | null): StorageLike & { data: Map<string, string> } {
  const data = new Map(Object.entries(init));
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      const err = failOn?.(k);
      if (err) throw err;
      data.set(k, String(v));
    },
    removeItem: (k) => void data.delete(k),
  };
}

const quota = () => Object.assign(new Error("The quota has been exceeded."), { name: "QuotaExceededError", code: 22 });
const security = () => Object.assign(new Error("The operation is insecure."), { name: "SecurityError", code: 18 });

test("saveErrorKind: quota errors (every browser's name for them) vs blocked storage", () => {
  assert.equal(saveErrorKind(quota()), "quota");
  assert.equal(saveErrorKind(Object.assign(new Error("x"), { name: "NS_ERROR_DOM_QUOTA_REACHED", code: 1014 })), "quota");
  assert.equal(saveErrorKind(Object.assign(new Error("x"), { name: "Error", code: 22 })), "quota");
  assert.equal(saveErrorKind(security()), "blocked");
  assert.equal(saveErrorKind("weird"), "blocked");
});

test("writeSave: null when saved, the kind of failure when not", () => {
  const ok = memory();
  assert.equal(writeSave(ok, "{}"), null);
  assert.equal(ok.data.get(PROGRESS_KEY), "{}");
  assert.equal(writeSave(memory({}, () => quota()), "{}"), "quota");
  assert.equal(writeSave(memory({}, () => security()), "{}"), "blocked");
});

test("openSave: nothing saved, a good save, and storage that can't be read", () => {
  assert.deepEqual(openSave(memory(), NOW), { kind: "empty" });
  const good = { version: 1, playerName: "Ana", tickets: {} };
  assert.deepEqual(openSave(memory({ [PROGRESS_KEY]: JSON.stringify(good) }), NOW), { kind: "ok", data: good });
  const blocked: StorageLike = { getItem: () => { throw security(); }, setItem: () => {}, removeItem: () => {} };
  assert.deepEqual(openSave(blocked, NOW), { kind: "blocked" });
});

test("openSave: a corrupt save is copied under its own key before anything can overwrite it", () => {
  const storage = memory({ [PROGRESS_KEY]: '{"version":1,"tickets":{' });
  assert.deepEqual(openSave(storage, NOW), { kind: "unreadable", reason: "corrupt", kept: true });
  assert.equal(storage.data.get(PROGRESS_KEY), '{"version":1,"tickets":{', "the original is left alone");
  assert.deepEqual(readUnreadableCopy(storage), { savedAt: NOW.toISOString(), reason: "corrupt", raw: '{"version":1,"tickets":{' });
});

test("openSave: a save from a newer version (or no version) is kept too", () => {
  const newer = JSON.stringify({ version: 2, tickets: { a: 1 } });
  const s1 = memory({ [PROGRESS_KEY]: newer });
  assert.deepEqual(openSave(s1, NOW), { kind: "unreadable", reason: "newer-version", kept: true });
  assert.equal(readUnreadableCopy(s1)?.raw, newer);

  const s2 = memory({ [PROGRESS_KEY]: JSON.stringify({ tickets: {} }) });
  assert.deepEqual(openSave(s2, NOW), { kind: "unreadable", reason: "unknown-version", kept: true });
  const s3 = memory({ [PROGRESS_KEY]: "null" });
  assert.equal((openSave(s3, NOW) as { reason: string }).reason, "corrupt");
});

test("openSave: opening the same unreadable save twice keeps one copy, with its first date", () => {
  const storage = memory({ [PROGRESS_KEY]: "garbage" });
  openSave(storage, NOW);
  assert.deepEqual(openSave(storage, new Date("2026-12-01T00:00:00Z")), { kind: "unreadable", reason: "corrupt", kept: true });
  assert.equal(readUnreadableCopy(storage)?.savedAt, NOW.toISOString());
});

test("openSave: when the copy can't be written, or a different copy is already kept, it says so (kept: false)", () => {
  const full = memory({ [PROGRESS_KEY]: "garbage" }, (k) => (k === UNREADABLE_KEY ? quota() : null));
  assert.deepEqual(openSave(full, NOW), { kind: "unreadable", reason: "corrupt", kept: false });

  const older = JSON.stringify({ savedAt: "2026-01-01T00:00:00.000Z", reason: "corrupt", raw: "first" });
  const taken = memory({ [PROGRESS_KEY]: "second", [UNREADABLE_KEY]: older });
  assert.deepEqual(openSave(taken, NOW), { kind: "unreadable", reason: "corrupt", kept: false });
  assert.equal(taken.data.get(UNREADABLE_KEY), older, "the first copy is never replaced");
});

test("readUnreadableCopy: null when there is none or it is damaged", () => {
  assert.equal(readUnreadableCopy(memory()), null);
  assert.equal(readUnreadableCopy(memory({ [UNREADABLE_KEY]: "nope" })), null);
  assert.equal(readUnreadableCopy(memory({ [UNREADABLE_KEY]: JSON.stringify({ raw: 3 }) })), null);
});

test("unreadableFileName: dated, says what it is", () => {
  assert.equal(unreadableFileName("2026-11-29T10:00:00.000Z"), "devjourney-unreadable-save-2026-11-29.json");
});

test("createDebouncer: many calls in a burst run once, after the quiet period", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    let runs = 0;
    const d = createDebouncer(() => runs++, 400);
    for (let i = 0; i < 20; i++) {
      d.schedule();
      mock.timers.tick(100);
    }
    assert.equal(runs, 0);
    assert.equal(d.pending(), true);
    mock.timers.tick(400);
    assert.equal(runs, 1);
    assert.equal(d.pending(), false);
  } finally {
    mock.timers.reset();
  }
});

test("createDebouncer: flush runs now if something is pending; cancel drops it", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    let runs = 0;
    const d = createDebouncer(() => runs++, 400);
    d.flush();
    assert.equal(runs, 0, "nothing pending: nothing to flush");
    d.schedule();
    d.flush();
    assert.equal(runs, 1);
    mock.timers.tick(1000);
    assert.equal(runs, 1, "a flushed save doesn't run again");
    d.schedule();
    d.cancel();
    mock.timers.tick(1000);
    assert.equal(runs, 1);
  } finally {
    mock.timers.reset();
  }
});
