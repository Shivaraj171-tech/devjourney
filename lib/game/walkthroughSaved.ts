// What a learner has done in each exam walkthrough, kept in this browser (localStorage), like
// the stepped lessons. Read by the walkthrough itself (components/Walkthrough.tsx) and by the
// exam room's weak-topics report (lib/game/examReport.ts). Every access is guarded: in private
// mode the walkthrough still works, it just doesn't remember.

export type WalkSaved = {
  /** Step ids finished (right, or answer shown). */
  done: string[];
  /** Step ids right on the first check. */
  firstTry: string[];
  /** Step ids where "Show me the answer" was used. */
  shown: string[];
  /** Per step, one entry per wrong check: the named mistake's note, or "" for an unnamed slip. */
  slips: Record<string, string[]>;
};

export const EMPTY_WALK: WalkSaved = { done: [], firstTry: [], shown: [], slips: {} };
const MAX_SLIPS = 20;

export const walkKey = (ticketId: string) => `devjourney.walkthrough.${ticketId}`;

const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((d): d is string => typeof d === "string") : []);

/** Parse a stored record, tolerating older saves (no `slips`) and junk. */
export function parseWalkSaved(raw: string | null): WalkSaved {
  if (!raw) return EMPTY_WALK;
  try {
    const v = JSON.parse(raw) as Partial<Record<keyof WalkSaved, unknown>>;
    const slips: Record<string, string[]> = {};
    if (v.slips && typeof v.slips === "object" && !Array.isArray(v.slips)) {
      for (const [k, list] of Object.entries(v.slips as Record<string, unknown>)) slips[k] = strings(list).slice(-MAX_SLIPS);
    }
    return { done: strings(v.done), firstTry: strings(v.firstTry), shown: strings(v.shown), slips };
  } catch {
    return EMPTY_WALK;
  }
}

export function readWalkSaved(ticketId: string): WalkSaved {
  try {
    return parseWalkSaved(window.localStorage.getItem(walkKey(ticketId)));
  } catch {
    return EMPTY_WALK;
  }
}

export function writeWalkSaved(ticketId: string, s: WalkSaved) {
  try {
    window.localStorage.setItem(walkKey(ticketId), JSON.stringify(s));
  } catch {
    /* private mode */
  }
}

/** Record one wrong check on a step (the mistake's note, or "" when it matched no known mistake). */
export function withSlip(s: WalkSaved, stepId: string, note: string): WalkSaved {
  const list = [...(s.slips[stepId] ?? []), note].slice(-MAX_SLIPS);
  return { ...s, slips: { ...s.slips, [stepId]: list } };
}
