// Phase 0 prototype (/prototype/fk2r/): what one tester did, kept only in this browser,
// and a results code the tester copies and sends back. Pure functions, unit-tested
// (lib/__tests__/prototype.test.ts); the page reads and writes localStorage through them.
//
// Nothing personal is asked for: a nickname the tester chooses and a coarse group
// (school, college, working). The code they type is saved under its own key (codeKey) in this
// browser, and is never part of the results code.

export type Group = "school" | "college" | "working";
export type Order = "touch" | "read";
export type Depth = "idea" | "maths" | "proof";
export type Task = "change" | "fix" | "write";
export type Step = "touch" | "predict" | "explain" | "code" | "recall";

export type ProtoEvent =
  | { t: number; k: "step"; step: Step }
  | { t: number; k: "goal"; id: string }
  | { t: number; k: "predict"; id: string; picked: number; right: boolean }
  | { t: number; k: "depth"; depth: Depth }
  | { t: number; k: "primer" }
  | { t: number; k: "explainer"; step: number }
  | { t: number; k: "task"; task: Task }
  | { t: number; k: "run"; passed: number; total: number }
  | { t: number; k: "solved"; task: Task }
  | { t: number; k: "recall"; id: string; right: boolean; unsure: boolean };

export type ProtoSession = {
  v: 1;
  lesson: string;
  nickname: string;
  group: Group;
  order: Order;
  startedAt: number;
  events: ProtoEvent[];
  solvedAt: number | null;
  recallDoneAt: number | null;
};

export const STORAGE_KEY = "devjourney:prototype:v1";
export const CODE_PREFIX = "DJP0.";
/** Where one lesson's session is kept. The first lesson keeps the original key, so testers who started it keep their progress. */
export const storageKey = (lesson: string) => (lesson === "fk2r" ? STORAGE_KEY : `${STORAGE_KEY}:${lesson}`);
/** Where the learner's code for one lesson is kept, apart from the session so it never gets into a results code. */
export const codeKey = (lesson: string) => `devjourney:prototype:code:${lesson}`;

/** A saved session, or null when there is none or it can't be read. */
export function parseSession(raw: string | null): ProtoSession | null {
  try {
    const s = JSON.parse(raw ?? "null") as ProtoSession | null;
    return s && s.v === 1 && Array.isArray(s.events) ? s : null;
  } catch {
    return null;
  }
}

/** The saved code by task size; anything that isn't text is left out. */
export function parseSavedCode(raw: string | null): Partial<Record<Task, string>> {
  try {
    const v = JSON.parse(raw ?? "null") as Partial<Record<Task, unknown>> | null;
    const out: Partial<Record<Task, string>> = {};
    for (const t of ["change", "fix", "write"] as const) if (typeof v?.[t] === "string") out[t] = v[t];
    return out;
  } catch {
    return {};
  }
}
const DAY = 86_400_000;

/** Step order for each arm of the comparison: touch first (the bet) or read first. */
export function stepOrder(order: Order): Step[] {
  return order === "touch" ? ["touch", "predict", "explain", "code", "recall"] : ["explain", "touch", "predict", "code", "recall"];
}

/** Starting dials by group; the learner can change both. */
export function defaultDials(group: Group): { depth: Depth; task: Task } {
  if (group === "school") return { depth: "idea", task: "change" };
  if (group === "college") return { depth: "maths", task: "write" };
  return { depth: "maths", task: "fix" };
}

/** Order from the URL (?order=touch|read) when the host sets it, else a coin toss. */
export function pickOrder(param: string | null, coin: number): Order {
  if (param === "touch" || param === "read") return param;
  return coin < 0.5 ? "touch" : "read";
}

export function newSession(lesson: string, nickname: string, group: Group, order: Order, now: number): ProtoSession {
  return { v: 1, lesson, nickname: nickname.trim().slice(0, 40), group, order, startedAt: now, events: [], solvedAt: null, recallDoneAt: null };
}

export function addEvent(s: ProtoSession, e: ProtoEvent): ProtoSession {
  const next = { ...s, events: [...s.events, e] };
  if (e.k === "solved" && s.solvedAt === null) next.solvedAt = e.t;
  if (e.k === "recall" && s.events.filter((x) => x.k === "recall").length + 1 >= 4 && s.recallDoneAt === null) next.recallDoneAt = e.t;
  return next;
}

/** When the recall check opens: delayDays after solving. null until solved. */
export function recallDueAt(s: ProtoSession, delayDays: number): number | null {
  return s.solvedAt === null ? null : s.solvedAt + delayDays * DAY;
}

export function recallOpen(s: ProtoSession, delayDays: number, now: number, tester = false): boolean {
  const due = recallDueAt(s, delayDays);
  return due !== null && (tester || now >= due);
}

export type Summary = {
  lesson: string;
  nickname: string;
  group: Group;
  order: Order;
  /** Minutes from first opening each step to opening the next (rounded to 0.1). */
  minutes: Partial<Record<Step, number>>;
  goals: number;
  predictionsRight: number;
  predictionsTotal: number;
  depths: Depth[];
  primer: boolean;
  /** Distinct maths-explainer steps the tester clicked to (0 if never used). */
  explainerSteps: number;
  task: Task | null;
  runs: number;
  solved: boolean;
  recallRight: number;
  recallTotal: number;
  recallUnsure: number;
  /** Days between solving and the recall check. */
  recallAfterDays: number | null;
};

export function summarise(s: ProtoSession): Summary {
  const opens = s.events.filter((e): e is Extract<ProtoEvent, { k: "step" }> => e.k === "step");
  const firstOpen = new Map<Step, number>();
  for (const e of opens) if (!firstOpen.has(e.step)) firstOpen.set(e.step, e.t);
  const ordered = [...firstOpen.entries()].sort((a, b) => a[1] - b[1]);
  const minutes: Partial<Record<Step, number>> = {};
  ordered.forEach(([step, t], i) => {
    const end = ordered.at(i + 1)?.[1] ?? (step === "code" ? s.solvedAt : null);
    if (end != null) minutes[step] = Math.round((end - t) / 6000) / 10;
  });
  const firstPick = new Map<string, boolean>();
  for (const e of s.events) if (e.k === "predict" && !firstPick.has(e.id)) firstPick.set(e.id, e.right);
  const depths: Depth[] = [];
  for (const e of s.events) if (e.k === "depth" && !depths.includes(e.depth)) depths.push(e.depth);
  const tasks = s.events.filter((e) => e.k === "task");
  const recall = new Map<string, Extract<ProtoEvent, { k: "recall" }>>();
  for (const e of s.events) if (e.k === "recall" && !recall.has(e.id)) recall.set(e.id, e);
  const lastTask = tasks.at(-1);
  return {
    lesson: s.lesson,
    nickname: s.nickname,
    group: s.group,
    order: s.order,
    minutes,
    goals: new Set(s.events.flatMap((e) => (e.k === "goal" ? [e.id] : []))).size,
    predictionsRight: [...firstPick.values()].filter(Boolean).length,
    predictionsTotal: firstPick.size,
    depths,
    primer: s.events.some((e) => e.k === "primer"),
    explainerSteps: new Set(s.events.flatMap((e) => (e.k === "explainer" ? [e.step] : []))).size,
    task: lastTask && lastTask.k === "task" ? lastTask.task : null,
    runs: s.events.filter((e) => e.k === "run").length,
    solved: s.solvedAt !== null,
    recallRight: [...recall.values()].filter((e) => e.right).length,
    recallTotal: recall.size,
    recallUnsure: [...recall.values()].filter((e) => e.unsure).length,
    recallAfterDays: s.solvedAt !== null && s.recallDoneAt !== null ? Math.round(((s.recallDoneAt - s.solvedAt) / DAY) * 10) / 10 : null,
  };
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): string {
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** The code a tester sends back: readable by /prototype/results/ only, nothing secret in it. */
export function encodeSession(s: ProtoSession): string {
  return CODE_PREFIX + toBase64Url(JSON.stringify(s));
}

export function decodeSession(code: string): ProtoSession | null {
  const c = code.trim();
  if (!c.startsWith(CODE_PREFIX)) return null;
  try {
    const s = JSON.parse(fromBase64Url(c.slice(CODE_PREFIX.length))) as ProtoSession;
    if (s?.v !== 1 || !Array.isArray(s.events) || typeof s.startedAt !== "number") return null;
    return s;
  } catch {
    return null;
  }
}

/** Every results code in a pasted block of text (one per line, or anywhere). */
export function decodeMany(text: string): ProtoSession[] {
  return (text.match(/DJP0\.[A-Za-z0-9_-]+/g) ?? []).flatMap((c) => {
    const s = decodeSession(c);
    return s ? [s] : [];
  });
}

export type LessonStatus = "new" | "started" | "solved" | "done";

/** Where a learner is in one lesson, from their saved session (null = never opened). */
export function lessonStatus(s: ProtoSession | null, recallQuestions = 4): LessonStatus {
  if (!s) return "new";
  if (s.recallDoneAt !== null || s.events.filter((e) => e.k === "recall").length >= recallQuestions) return "done";
  return s.solvedAt !== null ? "solved" : "started";
}
