// The rest of a learner's work: everything saved outside the main progress record (lib/progress/store.ts).
// Level 1 lessons and their code, lesson notes, exam walkthroughs, mock papers, flashcards and
// written derivations each keep their own localStorage key. Backup, restore and reset go through
// here, so "everything" in Settings really is everything.
//
// Pure functions over a Storage, so node can unit-test them.
import { isRecord } from "./codec.ts";

/** Saved values by localStorage key. */
export type Extras = Record<string, string>;

/** Every key that starts with one of these is the learner's work. A new saved feature adds its prefix here. */
export const EXTRA_PREFIXES = [
  "devjourney:prototype:", // Level 1 lessons (lib/prototype/session.ts)
  "devjourney.lesson.", // notes and steps in lessons (components/SteppedLesson.tsx)
  "devjourney.walkthrough.", // exam walkthroughs (lib/game/walkthroughSaved.ts)
  "devjourney.mock.", // mock papers (lib/game/mockSaved.ts)
  "devjourney.cards.", // flashcards (lib/game/flashcards.ts)
  "devjourney.derive.", // written derivations (lib/game/derivations.ts)
  "devjourney.project.", // write-it-yourself projects (lib/projects/saved.ts)
  "devjourney.playground.", // the playground's program (lib/projects/saved.ts)
] as const;

const isExtraKey = (key: string) => EXTRA_PREFIXES.some((p) => key.startsWith(p));

type ReadStorage = Pick<Storage, "length" | "key" | "getItem">;
type WriteStorage = ReadStorage & Pick<Storage, "setItem" | "removeItem">;

function extraKeys(storage: ReadStorage): string[] {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (k !== null && isExtraKey(k)) keys.push(k);
  }
  return keys.sort();
}

export function readExtras(storage: ReadStorage): Extras {
  return Object.fromEntries(extraKeys(storage).map((k) => [k, storage.getItem(k) ?? ""]));
}

export function clearExtras(storage: WriteStorage): void {
  for (const k of extraKeys(storage)) storage.removeItem(k);
}

/**
 * Replace the saved extras. If one doesn't fit (storage full), the old ones are put back
 * and this returns false, so a restore never leaves half of each.
 */
export function replaceExtras(storage: WriteStorage, next: Extras): boolean {
  const before = readExtras(storage);
  try {
    clearExtras(storage);
    for (const [k, v] of Object.entries(next)) storage.setItem(k, v);
    return true;
  } catch {
    clearExtras(storage);
    for (const [k, v] of Object.entries(before)) storage.setItem(k, v);
    return false;
  }
}

/** Extras from a backup: known keys only (a file must not write anything else), or null when malformed. */
export function parseExtras(raw: unknown): Extras | null {
  if (!isRecord(raw)) return null;
  const out: Extras = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v !== "string") return null;
    if (isExtraKey(k)) out[k] = v;
  }
  return out;
}
