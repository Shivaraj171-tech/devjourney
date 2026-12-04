// Mock exam papers in progress and done, kept in this browser (localStorage) per paper. A
// running paper keeps its end time, so a reload resumes the same clock; marks are recomputed
// from the saved entries (lib/game/examReport.ts scoreMock), never stored on their own.
import type { PartEntry } from "./examReport.ts";

export type MockRun = { startedAt: number; endsAt: number; entries: Record<string, PartEntry> };
export type MockAttempt = { startedAt: number; submittedAt: number; entries: Record<string, PartEntry> };
export type MockSaved = { running: MockRun | null; attempts: MockAttempt[] };

export const EMPTY_MOCK: MockSaved = { running: null, attempts: [] };
const MAX_ATTEMPTS = 5;
export const mockKey = (paperId: string) => `devjourney.mock.${paperId}`;

function entries(x: unknown): Record<string, PartEntry> {
  const out: Record<string, PartEntry> = {};
  if (!x || typeof x !== "object" || Array.isArray(x)) return out;
  for (const [k, v] of Object.entries(x as Record<string, unknown>)) {
    if (!v || typeof v !== "object") continue;
    const e = v as { typed?: unknown; picked?: unknown };
    const typed = Array.isArray(e.typed) ? e.typed.map((t) => (typeof t === "string" ? t : "")) : [];
    const picked = typeof e.picked === "number" && Number.isInteger(e.picked) ? e.picked : null;
    out[k] = { typed, picked };
  }
  return out;
}
const num = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : null);

export function parseMockSaved(raw: string | null): MockSaved {
  if (!raw) return EMPTY_MOCK;
  try {
    const v = JSON.parse(raw) as { running?: unknown; attempts?: unknown };
    let running: MockRun | null = null;
    if (v.running && typeof v.running === "object") {
      const r = v.running as Record<string, unknown>;
      const startedAt = num(r.startedAt);
      const endsAt = num(r.endsAt);
      if (startedAt !== null && endsAt !== null) running = { startedAt, endsAt, entries: entries(r.entries) };
    }
    const attempts: MockAttempt[] = [];
    if (Array.isArray(v.attempts)) {
      for (const a of v.attempts) {
        if (!a || typeof a !== "object") continue;
        const r = a as Record<string, unknown>;
        const startedAt = num(r.startedAt);
        const submittedAt = num(r.submittedAt);
        if (startedAt !== null && submittedAt !== null) attempts.push({ startedAt, submittedAt, entries: entries(r.entries) });
      }
    }
    return { running, attempts: attempts.slice(-MAX_ATTEMPTS) };
  } catch {
    return EMPTY_MOCK;
  }
}

export function readMockSaved(paperId: string): MockSaved {
  try {
    return parseMockSaved(window.localStorage.getItem(mockKey(paperId)));
  } catch {
    return EMPTY_MOCK;
  }
}

export function writeMockSaved(paperId: string, s: MockSaved) {
  try {
    window.localStorage.setItem(mockKey(paperId), JSON.stringify(s));
  } catch {
    /* private mode: the paper still works for this visit */
  }
}

export function startRun(s: MockSaved, now: number, minutes: number): MockSaved {
  return { ...s, running: { startedAt: now, endsAt: now + minutes * 60_000, entries: {} } };
}

/** Hand the running paper in: it becomes the latest attempt. */
export function submitRun(s: MockSaved, now: number): MockSaved {
  if (!s.running) return s;
  const attempt: MockAttempt = { startedAt: s.running.startedAt, submittedAt: Math.min(now, s.running.endsAt), entries: s.running.entries };
  return { running: null, attempts: [...s.attempts, attempt].slice(-MAX_ATTEMPTS) };
}
