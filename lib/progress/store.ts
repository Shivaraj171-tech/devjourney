"use client";
// Learner progress, saved in the browser's localStorage.
// Every read/write is wrapped in try/catch: storage can be missing or blocked
// (private windows, disabled site data) and the app must still work. It never loses
// progress silently (lib/progress/persist.ts): a failed write shows in useSaveStatus()
// (components/SaveNotice.tsx warns), and a save this version can't read is copied
// under its own key before it is replaced (downloadable from Settings).
import { useSyncExternalStore } from "react";
import { dayKey, WARMUP_XP } from "../game/rules";
import { byteXp, LEGACY_TUTORIAL_TICKETS, type ByteDecision, type PromptRecord, type SuggestionRecord } from "../game/byte";
import {
  formatsXp,
  recordAttempt,
  recordPrediction,
  recordWatched,
  type AttemptExtra,
  type AttemptKind,
  type FormatRecord,
} from "../game/formats";
import { betterExam, projectsXp, type ArmsProgress } from "../arms/finish";
import type { SkillsAttempt, SkillsCheckProgress, SkillsCheckResult } from "../game/skillsCheck";
import { mergeWarmupHistory, type WarmupAttempt } from "../game/warmups";
import { appendRun, cleanRunLog, runEntry, type RunLike, type RunLogEntry } from "../game/runLog";
import type { Track } from "../game/tracks";
import { clearExtras, readExtras, replaceExtras, type Extras } from "./extras";
import {
  createDebouncer,
  openSave,
  PROGRESS_KEY as KEY,
  readUnreadableCopy,
  UNREADABLE_KEY,
  writeSave,
  type SaveError,
  type UnreadableCopy,
  type UnreadableReason,
} from "./persist";

/** Typing in the editor saves this long after the last keystroke (and on leaving the page). */
const CODE_SAVE_DELAY_MS = 400;

export type TicketProgress = {
  /** The learner's current version of each edited file (path -> text). */
  code: Record<string, string>;
  runs: number;
  hintsUsed: number;
  solved: boolean;
  solvedAt?: string;
  /** XP earned for solving (tests or, for read tickets, the quiz). */
  solveXp: number;
  /** One entry per question: index of the first choice picked (null = unanswered). */
  quizFirstPick: (number | null)[];
  /** True once every question has been answered correctly (any number of tries). */
  quizDone: boolean;
  /** How many questions were answered right on the first try (set when the quiz is done). */
  quizFirstTryCorrect: number;
  quizXp: number;
  /** Review tickets: lines currently flagged ("path:line"). */
  reviewFlags?: string[];
  /** Review tickets: the flags from the last "Submit review". */
  reviewSubmitted?: string[];
  /** Review tickets: every distinct wrongly flagged line ever submitted (costs XP). */
  reviewFalseAlarms?: string[];
  /** Incident tickets: when the learner first opened it (ISO). Persisted so a reload doesn't reset the timer. */
  incidentStartedAt?: string;
  /** What the learner did with Byte's suggestion (byte.yaml), if it had one. */
  byteSuggestion?: SuggestionRecord;
  /** First pick on the ticket's "Ask Byte" prompt card. */
  bytePrompt?: PromptRecord;
  /** Extra task formats (formats.yaml), keyed "predict:0", "break_it:0", "parsons:0"... */
  formats?: Record<string, FormatRecord>;
  /**
   * What the learner's code did on each test run (lib/game/runLog.ts): checks passed,
   * failing check names, error kinds, a code hash. Never the code itself. Newest 20.
   */
  runLog?: RunLogEntry[];
  /** Step through was used since the last logged run. */
  steppedSinceRun?: boolean;
};

export type Progress = {
  version: 1;
  playerName: string;
  startedAt: string; // ISO date
  activeDays: string[]; // YYYY-MM-DD
  /**
   * Old saves only (one warm-up a day): by day (YYYY-MM-DD), which one and whether the
   * first pick was right. Moved into `warmupLog` when progress loads.
   */
  warmups?: Record<string, { id: string; correct: boolean }>;
  /** Every warm-up answered, first pick only, oldest first (lib/game/warmups.ts). */
  warmupLog?: WarmupAttempt[];
  /** True once the "how it works" intro has been dismissed. */
  onboarded?: boolean;
  /** The 12-question skills check: baseline and final results (optional: older saves have none). */
  skillsCheck?: SkillsCheckProgress;
  /** The robot arm exam and the finished projects (lib/arms/finish.ts). Optional: older saves have none. */
  arms?: ArmsProgress;
  /**
   * Tickets the learner has opened at least once (the first visit shows the story
   * unfolded, above Byte's card). Optional: older saves have none.
   */
  openedTickets?: string[];
  /**
   * The learning track the home screen puts first (lib/game/tracks.ts). Optional: saves
   * without one, and learners who never chose, get the Python story (no prompt forced).
   */
  track?: Track;
  tickets: Record<string, TicketProgress>;
};

function fresh(): Progress {
  return { version: 1, playerName: "You", startedAt: new Date().toISOString(), activeDays: [], tickets: {} };
}

// Server/first render uses a fixed empty snapshot so hydration matches.
const SERVER_SNAPSHOT: Progress = { version: 1, playerName: "You", startedAt: "1970-01-01T00:00:00.000Z", activeDays: [], tickets: {} };

let state: Progress | null = null;
const listeners = new Set<() => void>();

// ---------- save status (shown by components/SaveNotice.tsx) ----------

export type SaveStatus = {
  /**
   * Why the last write didn't reach storage: "quota" (full), "blocked" (private mode,
   * site data off), "protected" (an unreadable save couldn't be copied, so it is not
   * overwritten). null: saved.
   */
  failed: SaveError | "protected" | null;
  /** This page load found a save it couldn't read, kept a copy and started fresh. */
  recovered: UnreadableReason | null;
};

const SAVED: SaveStatus = { failed: null, recovered: null };
let status: SaveStatus = SAVED;
/** False while an unreadable save has no copy: writing would destroy the only one. */
let writable = true;
const statusListeners = new Set<() => void>();

/** `notify: false` while React renders (the first load): subscribers read it when they subscribe. */
function setStatus(patch: Partial<SaveStatus>, notify = true) {
  const next = { ...status, ...patch };
  if (next.failed === status.failed && next.recovered === status.recovered) return;
  status = next;
  if (notify) for (const l of statusListeners) l();
}

function load(notify = true): Progress {
  writable = true;
  let storage: Storage;
  try {
    storage = window.localStorage;
  } catch {
    return fresh(); // the first save reports "blocked"
  }
  const opened = openSave(storage, new Date());
  if (opened.kind === "ok") {
    return migrate({ ...fresh(), ...(opened.data as Partial<Progress>) });
  }
  if (opened.kind === "unreadable") {
    writable = opened.kept;
    setStatus(opened.kept ? { recovered: opened.reason } : { failed: "protected" }, notify);
  }
  return fresh();
}

/** Bring older saves up to date. Everything new is optional, so this only moves data. */
function migrate(p: Progress): Progress {
  let next = p;
  if (next.warmups) {
    next = { ...next, warmupLog: mergeWarmupHistory(next.warmupLog, next.warmups) };
    delete next.warmups;
  }
  // Byte decisions saved before ticket.yaml had `tutorial`: mark the practice rounds.
  for (const id of LEGACY_TUTORIAL_TICKETS) {
    const t = next.tickets[id];
    if (t?.byteSuggestion && t.byteSuggestion.tutorial === undefined) {
      next = { ...next, tickets: { ...next.tickets, [id]: { ...t, byteSuggestion: { ...t.byteSuggestion, tutorial: true } } } };
    }
  }
  return next;
}

function save() {
  if (!writable) return setStatus({ failed: "protected" });
  let storage: Storage;
  try {
    storage = window.localStorage;
  } catch {
    return setStatus({ failed: "blocked" });
  }
  setStatus({ failed: writeSave(storage, JSON.stringify(state)) });
}

const codeSave = createDebouncer(save, CODE_SAVE_DELAY_MS);

function getSnapshot(): Progress {
  if (state === null) {
    state = load(false);
    // Typing saves after a pause: don't lose the last keystrokes when the tab goes away.
    window.addEventListener("pagehide", codeSave.flush);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") codeSave.flush();
    });
  }
  return state;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = load();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** `later`: save after a pause in a burst of changes (typing). Otherwise save now. */
function update(fn: (draft: Progress) => Progress, later = false) {
  state = fn(getSnapshot());
  if (later) codeSave.schedule();
  else {
    codeSave.cancel(); // this save includes the pending code too
    save();
  }
  for (const l of listeners) l();
}

export function emptyTicket(): TicketProgress {
  return { code: {}, runs: 0, hintsUsed: 0, solved: false, solveXp: 0, quizFirstPick: [], quizDone: false, quizFirstTryCorrect: 0, quizXp: 0 };
}

function updateTicket(id: string, fn: (t: TicketProgress) => TicketProgress, later = false) {
  update((p) => {
    const today = dayKey(new Date());
    const activeDays = p.activeDays.includes(today) ? p.activeDays : [...p.activeDays, today];
    return { ...p, activeDays, tickets: { ...p.tickets, [id]: fn({ ...emptyTicket(), ...p.tickets[id] }) } };
  }, later);
}

// ---------- hooks & selectors ----------

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT);
}

function subscribeStatus(listener: () => void) {
  statusListeners.add(listener);
  return () => void statusListeners.delete(listener);
}

/** Whether progress is reaching storage, and whether an unreadable save was set aside. */
export function useSaveStatus(): SaveStatus {
  return useSyncExternalStore(
    subscribeStatus,
    () => {
      getSnapshot(); // loading may already have found a problem
      return status;
    },
    () => SAVED,
  );
}

// ---------- the copy of an unreadable save ----------

/** The kept copy of a save this version couldn't read, if any. */
export function unreadableCopy(): UnreadableCopy | null {
  try {
    return readUnreadableCopy(window.localStorage);
  } catch {
    return null;
  }
}

/** Delete the kept copy (after downloading it). */
export function deleteUnreadableCopy() {
  getSnapshot();
  // Copy kept on this load: replace the unreadable save with today's progress first, or
  // the next load would find it again and keep it again.
  if (writable) save();
  try {
    window.localStorage.removeItem(UNREADABLE_KEY);
  } catch {
    return;
  }
  setStatus({ recovered: null });
  if (!writable) {
    // The copy was an older one, and the save still here had none: load keeps it now.
    state = load();
    if (writable) setStatus({ failed: null });
    for (const l of listeners) l();
  }
}

const EMPTY = emptyTicket();

export function ticketProgress(p: Progress, id: string): TicketProgress {
  const t = p.tickets[id];
  return t ? { ...EMPTY, ...t } : EMPTY;
}

export function totalXp(p: Progress): number {
  const tickets = Object.values(p.tickets).reduce(
    (sum, t) => sum + t.solveXp + t.quizXp + byteXp(t) + formatsXp(t.formats),
    0,
  );
  const warmups = warmupHistory(p).filter((w) => w.correct).length * WARMUP_XP;
  return tickets + warmups + projectsXp(p.arms);
}

/** Every warm-up answered (old one-a-day saves included), oldest first. */
export function warmupHistory(p: Progress): WarmupAttempt[] {
  return mergeWarmupHistory(p.warmupLog, p.warmups);
}

export function daysSinceStart(p: Progress, now: Date): number {
  return Math.max(0, Math.floor((now.getTime() - new Date(p.startedAt).getTime()) / 86_400_000));
}

// ---------- actions ----------

export const actions = {
  /** Every keystroke: in memory now, written to storage after a pause (CODE_SAVE_DELAY_MS). */
  saveCode(id: string, path: string, text: string) {
    updateTicket(id, (t) => ({ ...t, code: { ...t.code, [path]: text } }), true);
  },
  resetCode(id: string) {
    updateTicket(id, (t) => ({ ...t, code: {} }));
  },
  /** Record a test run. `xpIfSolved` is awarded only the first time it passes. */
  recordRun(id: string, passed: boolean, xpIfSolved: (runs: number, hintsUsed: number) => number) {
    // Only a merge counts toward the day streak: pressing Run on a fresh ticket isn't a day of
    // learning (audit flaw 14). Quiz answers, warm-ups and Byte calls still count.
    const solving = passed && !getSnapshot().tickets[id]?.solved;
    (solving ? updateTicket : patchTicket)(id, (t) => {
      const runs = t.runs + 1;
      if (t.solved || !passed) return { ...t, runs };
      return { ...t, runs, solved: true, solvedAt: new Date().toISOString(), solveXp: xpIfSolved(runs, t.hintsUsed) };
    });
  },
  revealHint(id: string) {
    patchTicket(id, (t) => ({ ...t, hintsUsed: t.hintsUsed + 1 }));
  },
  /** Record a quiz answer; only the first pick per question counts for XP. */
  answerQuestion(id: string, index: number, choice: number, count: number) {
    updateTicket(id, (t) => {
      const picks = [...t.quizFirstPick];
      while (picks.length < count) picks.push(null);
      if (picks[index] === null) picks[index] = choice;
      return { ...t, quizFirstPick: picks };
    });
  },
  /** Called when every question has been answered correctly. */
  finishQuiz(id: string, quizXp: number, firstTryCorrect: number, solveXp?: number) {
    updateTicket(id, (t) => {
      if (t.quizDone) return t;
      const next = { ...t, quizDone: true, quizXp, quizFirstTryCorrect: firstTryCorrect };
      if (solveXp !== undefined && !t.solved) {
        return { ...next, solved: true, solvedAt: new Date().toISOString(), solveXp };
      }
      return next;
    });
  },
  /** Record a warm-up answer (first pick per warm-up per day only); counts as an active day. */
  answerWarmup(id: string, correct: boolean) {
    update((p) => {
      const today = dayKey(new Date());
      const log = warmupHistory(p);
      if (log.some((a) => a.id === id && a.day === today)) return p;
      const activeDays = p.activeDays.includes(today) ? p.activeDays : [...p.activeDays, today];
      const next: Progress = { ...p, activeDays, warmupLog: [...log, { id, day: today, correct }] };
      delete next.warmups; // now part of warmupLog
      return next;
    });
  },
  /** Close the first-visit intro; with a track, the learner picked one in it. */
  finishOnboarding(track?: Track) {
    update((p) => ({ ...p, onboarded: true, ...(track ? { track } : {}) }));
  },
  /** Switch the learning track. Only the home screen's order changes: progress in every track is kept. */
  setTrack(track: Track) {
    update((p) => ({ ...p, track }));
  },
  setName(name: string) {
    update((p) => ({ ...p, playerName: name.trim().slice(0, 24) || "You" }));
  },
  /** Start over: the progress record and everything saved beside it (lib/progress/extras.ts). */
  resetAll() {
    update(() => fresh());
    try {
      clearExtras(window.localStorage);
    } catch {
      // Storage is blocked: nothing was saved there.
    }
  },
  /** Replace everything with restored progress (validated first by lib/progress/backup.ts). */
  replaceAll(next: Progress) {
    update(() => migrate({ ...fresh(), ...next }));
  },
  /** Restore the work saved beside the progress record. False when it didn't fit (what was there is kept). */
  replaceExtras(next: Extras): boolean {
    try {
      return replaceExtras(window.localStorage, next);
    } catch {
      return false;
    }
  },
};

/** Lessons, exam work and flashcards, for a backup. */
export function currentExtras(): Extras {
  try {
    return readExtras(window.localStorage);
  } catch {
    return {};
  }
}

// ---------- review & incident tickets ----------

/** Like updateTicket, but doesn't count as activity for the streak (e.g. just opening a page). */
function patchTicket(id: string, fn: (t: TicketProgress) => TicketProgress) {
  update((p) => ({ ...p, tickets: { ...p.tickets, [id]: fn({ ...emptyTicket(), ...p.tickets[id] }) } }));
}

export const reviewActions = {
  /** Flag or unflag one line ("path:line"). */
  toggleFlag(id: string, key: string) {
    patchTicket(id, (t) => {
      const flags = t.reviewFlags ?? [];
      return { ...t, reviewFlags: flags.includes(key) ? flags.filter((f) => f !== key) : [...flags, key] };
    });
  },
  /**
   * Submit the current flags. `falseAlarms` are the wrong flags in this submit; they are
   * remembered (each line once). If `passed`, the ticket is solved with `xpFor(totalFalseAlarms, hintsUsed)`.
   */
  submit(id: string, falseAlarms: string[], passed: boolean, xpFor: (falseAlarms: number, hintsUsed: number) => number) {
    updateTicket(id, (t) => {
      const allFalse = [...new Set([...(t.reviewFalseAlarms ?? []), ...falseAlarms])];
      const next = { ...t, reviewSubmitted: [...(t.reviewFlags ?? [])], reviewFalseAlarms: allFalse };
      if (t.solved || !passed) return next;
      return { ...next, solved: true, solvedAt: new Date().toISOString(), solveXp: xpFor(allFalse.length, t.hintsUsed) };
    });
  },
};

export const visitActions = {
  /** Remember that a ticket page was opened (not activity for the streak). */
  opened(id: string) {
    if (getSnapshot().openedTickets?.includes(id)) return;
    update((p) => (p.openedTickets?.includes(id) ? p : { ...p, openedTickets: [...(p.openedTickets ?? []), id] }));
  },
};

export const incidentActions = {
  /** Start the incident clock the first time the ticket is opened (no-op afterwards). */
  start(id: string) {
    if (getSnapshot().tickets[id]?.incidentStartedAt) return;
    patchTicket(id, (t) => (t.incidentStartedAt ? t : { ...t, incidentStartedAt: new Date().toISOString() }));
  },
};

// ---------- Byte (the office AI) ----------

export const byteActions = {
  /**
   * Record the learner's decision on Byte's suggestion (first decision only).
   * For "accept" and "edit", `apply` is the file and its new text, saved as the learner's code.
   */
  decide(
    id: string,
    decision: ByteDecision,
    correct: boolean,
    apply?: { path: string; text: string },
    why?: { reason: number; reasonCorrect: boolean },
    tutorial = false,
  ) {
    updateTicket(id, (t) => {
      if (t.byteSuggestion) return t;
      const record: SuggestionRecord = { decision, correct, runsAtDecision: t.runs, ...why, ...(tutorial ? { tutorial: true as const } : {}) };
      const code = apply ? { ...t.code, [apply.path]: apply.text } : t.code;
      return { ...t, code, byteSuggestion: record };
    });
  },
  /** Record the first prompt picked on the "Ask Byte" card; later picks are just for comparing. */
  pickPrompt(id: string, index: number, best: boolean) {
    updateTicket(id, (t) => (t.bytePrompt ? t : { ...t, bytePrompt: { firstPick: index, best } }));
  },
};

// ---------- Extra task formats (formats.yaml) ----------
// Scoring lives in lib/game/formats.ts; these only store its records.

function updateFormat(id: string, key: string, fn: (rec: FormatRecord | undefined) => FormatRecord) {
  updateTicket(id, (t) => {
    const before = t.formats?.[key];
    const after = fn(before);
    return after === before ? t : { ...t, formats: { ...t.formats, [key]: after } };
  });
}

export const formatActions = {
  /** Lock in a "Predict the output" answer (the first one counts). */
  predict(id: string, key: string, prediction: string, correct: boolean) {
    updateFormat(id, key, (rec) => recordPrediction(rec, prediction, correct));
  },
  /** One "Break Byte's code", Parsons or trace-table check. No-op once that item is done. */
  attempt(id: string, key: string, kind: AttemptKind, success: boolean, extra?: AttemptExtra) {
    updateFormat(id, key, (rec) => recordAttempt(kind, rec, success, extra));
  },
  /** Trace table: "Watch it run" opened (the real values shown). */
  watch(id: string, key: string) {
    updateFormat(id, key, (rec) => recordWatched(rec));
  },
};

// ---------- what the learner's code did (lib/game/runLog.ts) ----------

export const codeRunActions = {
  /**
   * Log one test run: `files` is the code as run (starter + edits), `totalChecks` the
   * ticket's number of checks. Runs that say nothing about the code (Python failed to
   * load) are not logged. Doesn't touch runs/XP (actions.recordRun does that).
   */
  logRun(id: string, result: RunLike, files: Record<string, string>, totalChecks: number) {
    const t = getSnapshot().tickets[id];
    const log = cleanRunLog(t?.runLog);
    const entry = runEntry({ prev: log.at(-1), result, files, totalChecks, stepped: !!t?.steppedSinceRun, now: Date.now() });
    if (!entry) return;
    patchTicket(id, (tp) => {
      const next = { ...tp, runLog: appendRun(log, entry) };
      delete next.steppedSinceRun;
      return next;
    });
  },
  /** Step through was used on this ticket (recorded on the next run's log entry). */
  steppedThrough(id: string) {
    if (getSnapshot().tickets[id]?.steppedSinceRun) return;
    patchTicket(id, (t) => ({ ...t, steppedSinceRun: true }));
  },
};

// ---------- the skills check (lib/game/skillsCheck.ts) ----------

export const skillsCheckActions = {
  /** Save a finished attempt. Each attempt is taken once: a second save is ignored. */
  finish(attempt: SkillsAttempt, result: SkillsCheckResult) {
    update((p) => (p.skillsCheck?.[attempt] ? p : { ...p, skillsCheck: { ...p.skillsCheck, [attempt]: result } }));
  },
  /** "Skip for now" on the baseline offer. */
  skipBaseline() {
    update((p) => ({ ...p, skillsCheck: { ...p.skillsCheck, baselineSkipped: true } }));
  },
};

// ---------- the end of the robot arms road (lib/arms/finish.ts) ----------

export const armsActions = {
  exam(now: NonNullable<ArmsProgress["exam"]>) {
    update((p) => ({ ...p, arms: { ...p.arms, exam: betterExam(p.arms?.exam, now) } }));
  },
  /** A project's checks all passed. Only the first time counts. */
  projectDone(id: string) {
    update((p) => (p.arms?.projects?.[id] ? p : { ...p, arms: { ...p.arms, projects: { ...p.arms?.projects, [id]: new Date().toISOString() } } }));
  },
};

/** The current record of one format item (undefined if untouched). */
export function formatRecord(t: TicketProgress, key: string): FormatRecord | undefined {
  return t.formats?.[key];
}
