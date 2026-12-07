// Write-it-out derivations (components/Derivations.tsx): the learner solves on paper, opens the
// model answer, and ticks the mark-scheme lines they really earned. Every attempt is kept, so
// a weak derivation can be tried again and the best and latest scores both show. Pure
// functions plus localStorage helpers; unit-tested in lib/__tests__/derivations.test.ts.
import type { RubricLine } from "../content/types.ts";

export type Attempt = { at: string; got: number; total: number; ticked: number[]; seconds: number };
/** question id -> attempts, oldest first. */
export type SheetSaved = Record<string, Attempt[]>;

export const sheetKey = (sheetId: string) => `devjourney.derive.${sheetId}`;

/** Marks earned for the ticked rubric lines (indices out of range or repeated count once, never). */
export function marksFor(rubric: RubricLine[], ticked: number[]): number {
  return [...new Set(ticked)].reduce((sum, i) => sum + (rubric[i]?.marks ?? 0), 0);
}

/** The minutes a question is worth on a 3-hour, 40-mark paper (180 / 40 = 4.5 a mark), rounded up. */
export const budgetMinutes = (marks: number) => Math.ceil(marks * 4.5);

export function summary(attempts: Attempt[] | undefined): { tries: number; best: number; latest: number; total: number } | null {
  if (!attempts?.length) return null;
  const last = attempts[attempts.length - 1];
  return { tries: attempts.length, best: Math.max(...attempts.map((a) => a.got)), latest: last.got, total: last.total };
}

/** "m:ss". */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function parseSheetSaved(raw: string | null): SheetSaved {
  try {
    const v = raw ? JSON.parse(raw) : {};
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    const out: SheetSaved = {};
    for (const [k, list] of Object.entries(v)) {
      if (!Array.isArray(list)) continue;
      const ok = list.filter(
        (a): a is Attempt =>
          !!a && typeof a === "object" && typeof a.at === "string" && Number.isFinite(a.got) && Number.isFinite(a.total) && Array.isArray(a.ticked) && Number.isFinite(a.seconds),
      );
      if (ok.length) out[k] = ok;
    }
    return out;
  } catch {
    return {};
  }
}

export function readSheetSaved(sheetId: string): SheetSaved {
  try {
    return parseSheetSaved(window.localStorage.getItem(sheetKey(sheetId)));
  } catch {
    return {};
  }
}

export function writeSheetSaved(sheetId: string, s: SheetSaved): void {
  try {
    window.localStorage.setItem(sheetKey(sheetId), JSON.stringify(s));
  } catch {
    // Private mode or full storage: the attempt still shows, it just isn't remembered.
  }
}
