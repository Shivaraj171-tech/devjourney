// Flashcards (components/Flashcards.tsx): self-graded cards in Leitner boxes, the same expanding
// intervals as the daily warm-ups (1, 3, 7, 14 days; lib/game/warmups.ts). "I knew it" moves a
// card up a box; "Not yet" sends it back to box 1, due tomorrow, and it comes round again at the
// end of today's session. Pure functions plus localStorage helpers; unit-tested in
// lib/__tests__/flashcards.test.ts.
import { addDays, MAX_BOX, REVIEW_INTERVALS } from "./warmups.ts";

export type CardMemo = {
  /** 1 to MAX_BOX. */
  box: number;
  /** First local day (YYYY-MM-DD) it is due again. */
  due: string;
  seen: number;
  lastKnew: boolean;
};

/** card id -> memo; cards never seen are absent. */
export type DeckSaved = Record<string, CardMemo>;

export const NEW_PER_SESSION = 10;

export const deckKey = (deckId: string) => `devjourney.cards.${deckId}`;

export function grade(memo: CardMemo | undefined, knew: boolean, today: string): CardMemo {
  const box = knew ? Math.min(MAX_BOX, (memo?.box ?? 0) + 1) : 1;
  return { box, due: addDays(today, knew ? REVIEW_INTERVALS[box - 1] : 1), seen: (memo?.seen ?? 0) + 1, lastKnew: knew };
}

/** Today's queue: due cards (most overdue first), then up to `newLimit` unseen cards in deck order. */
export function sessionQueue<C extends { id: string }>(cards: C[], saved: DeckSaved, today: string, newLimit = NEW_PER_SESSION): C[] {
  const due = cards.filter((c) => saved[c.id] && saved[c.id].due <= today).sort((a, b) => (saved[a.id].due < saved[b.id].due ? -1 : saved[a.id].due > saved[b.id].due ? 1 : 0));
  const fresh = cards.filter((c) => !saved[c.id]).slice(0, newLimit);
  return [...due, ...fresh];
}

export type DeckStats = { total: number; fresh: number; due: number; learning: number; known: number; nextDue: string | null };

/** "known": box 3 or higher (a week or more between reviews). */
export function deckStats(cards: { id: string }[], saved: DeckSaved, today: string): DeckStats {
  let fresh = 0;
  let due = 0;
  let learning = 0;
  let known = 0;
  let nextDue: string | null = null;
  for (const c of cards) {
    const m = saved[c.id];
    if (!m) {
      fresh++;
      continue;
    }
    if (m.due <= today) due++;
    else if (nextDue === null || m.due < nextDue) nextDue = m.due;
    if (m.box >= 3) known++;
    else learning++;
  }
  return { total: cards.length, fresh, due, learning, known, nextDue };
}

export function parseDeckSaved(raw: string | null): DeckSaved {
  if (!raw) return {};
  try {
    const v: unknown = JSON.parse(raw);
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    const out: DeckSaved = {};
    for (const [id, m] of Object.entries(v as Record<string, unknown>)) {
      if (!m || typeof m !== "object") continue;
      const r = m as Record<string, unknown>;
      if (typeof r.box !== "number" || typeof r.due !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(r.due)) continue;
      out[id] = { box: Math.max(1, Math.min(MAX_BOX, Math.round(r.box))), due: r.due, seen: typeof r.seen === "number" ? r.seen : 1, lastKnew: r.lastKnew === true };
    }
    return out;
  } catch {
    return {};
  }
}

export function readDeckSaved(deckId: string): DeckSaved {
  try {
    return parseDeckSaved(window.localStorage.getItem(deckKey(deckId)));
  } catch {
    return {};
  }
}

export function writeDeckSaved(deckId: string, s: DeckSaved): void {
  try {
    window.localStorage.setItem(deckKey(deckId), JSON.stringify(s));
  } catch {
    // Private mode or full storage: the session still works, it just isn't remembered.
  }
}
