// Reading and writing the progress save, without React and without `window`, so the
// failure cases are unit-tested (lib/__tests__/persist.test.ts). lib/progress/store.ts
// uses it with window.localStorage.
//
// Never lose progress silently:
//   - a write that fails says why ("quota": storage full; "blocked": private mode,
//     site data turned off), so the UI can warn instead of pretending it saved;
//   - a save this version can't read (damaged JSON, a newer version from a newer build,
//     no version) is copied under UNREADABLE_KEY before anything may overwrite it. One
//     copy at most: if the copy can't be written, or a different one is already kept,
//     `kept` is false and the store must not overwrite the original either.

export const PROGRESS_KEY = "devjourney:progress:v1";
export const UNREADABLE_KEY = "devjourney:progress:unreadable:v1";
const CURRENT_VERSION = 1;

export type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export type SaveError = "quota" | "blocked";
export type UnreadableReason = "corrupt" | "newer-version" | "unknown-version";
export type UnreadableCopy = { savedAt: string; reason: UnreadableReason; raw: string };

export type Opened =
  | { kind: "empty" }
  | { kind: "blocked" }
  | { kind: "ok"; data: Record<string, unknown> }
  | { kind: "unreadable"; reason: UnreadableReason; kept: boolean };

export function saveErrorKind(err: unknown): SaveError {
  const e = err as { name?: unknown; code?: unknown } | null;
  if (e && typeof e === "object") {
    if (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED") return "quota";
    if (e.code === 22 || e.code === 1014) return "quota";
  }
  return "blocked";
}

/** Write the save. null when it was written, otherwise why not. */
export function writeSave(storage: StorageLike, json: string): SaveError | null {
  try {
    storage.setItem(PROGRESS_KEY, json);
    return null;
  } catch (err) {
    return saveErrorKind(err);
  }
}

function classify(raw: string): { data: Record<string, unknown> } | { reason: UnreadableReason } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { reason: "corrupt" };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { reason: "corrupt" };
  const version = (parsed as { version?: unknown }).version;
  if (version === CURRENT_VERSION) return { data: parsed as Record<string, unknown> };
  if (typeof version === "number" && version > CURRENT_VERSION) return { reason: "newer-version" };
  return { reason: "unknown-version" };
}

export function readUnreadableCopy(storage: StorageLike): UnreadableCopy | null {
  try {
    const parsed = JSON.parse(storage.getItem(UNREADABLE_KEY) ?? "null") as Partial<UnreadableCopy> | null;
    if (parsed && typeof parsed.raw === "string" && typeof parsed.savedAt === "string" && typeof parsed.reason === "string") {
      return parsed as UnreadableCopy;
    }
  } catch {
    // damaged or blocked: as if there were none
  }
  return null;
}

/** Keep `raw` under UNREADABLE_KEY. True if it is kept now (or already was). */
function keepCopy(storage: StorageLike, raw: string, reason: UnreadableReason, now: Date): boolean {
  let existing: string | null;
  try {
    existing = storage.getItem(UNREADABLE_KEY);
  } catch {
    return false;
  }
  if (existing !== null) return readUnreadableCopy(storage)?.raw === raw;
  try {
    storage.setItem(UNREADABLE_KEY, JSON.stringify({ savedAt: now.toISOString(), reason, raw } satisfies UnreadableCopy));
    return true;
  } catch {
    return false;
  }
}

export function openSave(storage: StorageLike, now: Date): Opened {
  let raw: string | null;
  try {
    raw = storage.getItem(PROGRESS_KEY);
  } catch {
    return { kind: "blocked" };
  }
  if (raw === null || raw === "") return { kind: "empty" };
  const c = classify(raw);
  if ("data" in c) return { kind: "ok", data: c.data };
  return { kind: "unreadable", reason: c.reason, kept: keepCopy(storage, raw, c.reason, now) };
}

export function unreadableFileName(savedAt: string): string {
  return `devjourney-unreadable-save-${savedAt.slice(0, 10)}.json`;
}

/** Run `fn` once, `ms` after the last schedule() of a burst. flush() runs it now if pending. */
export function createDebouncer(fn: () => void, ms: number) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const cancel = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };
  return {
    schedule() {
      cancel();
      timer = setTimeout(() => {
        timer = null;
        fn();
      }, ms);
    },
    flush() {
      if (timer === null) return;
      cancel();
      fn();
    },
    cancel,
    pending: () => timer !== null,
  };
}
