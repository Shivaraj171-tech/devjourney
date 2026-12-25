// The exam room (components/ExamRoom.tsx): marking a mock paper, and the weak-topics report
// built from what the learner actually did in the walkthroughs and the mock papers. Pure
// functions, unit-tested in lib/__tests__/examReport.test.ts.
import type { MockExam } from "../content/types.ts";
import { checkStep } from "./walkthrough.ts";
import { EMPTY_WALK, type WalkSaved } from "./walkthroughSaved.ts";

/** What was entered for one part: one string per box, or the picked choice. */
export type PartEntry = { typed: string[]; picked: number | null };

export type PartResult = {
  key: string;
  marks: number;
  got: number;
  /** "right", "wrong", "unreadable" (a box isn't a number) or "blank" (nothing entered). */
  verdict: "right" | "wrong" | "unreadable" | "blank";
  /** The note of the known mistake this answer matches, if any. */
  mistake?: string;
};

export type MockScore = {
  score: number;
  total: number;
  parts: Record<string, PartResult>;
  byQuestion: Record<string, { score: number; total: number }>;
};

export const partKey = (questionId: string, partId: string) => `${questionId}.${partId}`;

/** Mark a paper. A part scores all its marks or none (the answer boxes are the final results). */
export function scoreMock(exam: MockExam, entries: Record<string, PartEntry>): MockScore {
  const parts: Record<string, PartResult> = {};
  const byQuestion: MockScore["byQuestion"] = {};
  let score = 0;
  let total = 0;
  for (const q of exam.questions) {
    let qs = 0;
    let qt = 0;
    for (const p of q.parts) {
      const key = partKey(q.id, p.id);
      const e = entries[key];
      qt += p.marks;
      const blank = !e || (e.picked === null && e.typed.every((t) => t.trim() === ""));
      if (blank) {
        parts[key] = { key, marks: p.marks, got: 0, verdict: "blank" };
        continue;
      }
      const v = checkStep(p.answer, e.typed, e.picked, p.mistakes);
      if (v.ok) {
        parts[key] = { key, marks: p.marks, got: p.marks, verdict: "right" };
        qs += p.marks;
      } else if (v.reason === "unreadable") {
        parts[key] = { key, marks: p.marks, got: 0, verdict: "unreadable" };
      } else {
        parts[key] = { key, marks: p.marks, got: 0, verdict: "wrong", ...(v.mistake ? { mistake: v.mistake } : {}) };
      }
    }
    byQuestion[q.id] = { score: qs, total: qt };
    score += qs;
    total += qt;
  }
  return { score, total, parts, byQuestion };
}

/** Seconds left on a running paper (never below 0). */
export function secondsLeft(endsAt: number, now: number): number {
  return Math.max(0, Math.ceil((endsAt - now) / 1000));
}

export function clockText(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const mm = String(m).padStart(h > 0 ? 2 : 1, "0");
  return `${h > 0 ? `${h}:` : ""}${mm}:${String(s).padStart(2, "0")}`;
}

// ---------- weak topics ----------

export type TopicInput = {
  ticketId: string;
  title: string;
  topic: string;
  stepCount: number;
  solved: boolean;
  saved: WalkSaved;
};

export type TopicStatus = "weak" | "shaky" | "strong" | "done" | "not-started";

export type TopicRow = {
  ticketId: string;
  title: string;
  topic: string;
  status: TopicStatus;
  /** Walkthrough steps finished, and right on the first check. */
  done: number;
  firstTry: number;
  stepCount: number;
  shown: number;
  slips: number;
  /** Marks dropped on mock-paper questions that practise this topic (last attempt). */
  mockLost: number;
  mockTotal: number;
  /** Why, in a few words: "3 of 7 steps right first time, 4 marks dropped in the mock". */
  why: string;
};

export type MistakeCount = { say: string; count: number; ticketId: string; title: string };

/** One marked paper: the exam room passes each paper's first (cold) sitting. */
export type PaperResult = { exam: MockExam; score: MockScore };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * One row per walkthrough topic. The status combines the walkthroughs (share of finished steps
 * right first time) and the mock papers (share of marks kept on the questions that practise
 * this topic, over every paper passed in), taking the weaker of the two. Mock questions can also
 * practise a module ticket without a walkthrough: each of those gets a row once its paper was sat.
 */
export function topicRows(topics: TopicInput[], papers: PaperResult[] = []): TopicRow[] {
  const mockFor = new Map<string, { lost: number; total: number }>();
  const known = new Set(topics.map((t) => t.ticketId));
  const extra: TopicInput[] = [];
  for (const { exam, score: last } of papers) {
    for (const q of exam.questions) {
      const r = last.byQuestion[q.id];
      if (!r) continue;
      if (!known.has(q.practice)) {
        known.add(q.practice);
        extra.push({ ticketId: q.practice, title: q.practiceTitle, topic: q.title, stepCount: 0, solved: false, saved: EMPTY_WALK });
      }
      const m = mockFor.get(q.practice) ?? { lost: 0, total: 0 };
      mockFor.set(q.practice, { lost: m.lost + (r.total - r.score), total: m.total + r.total });
    }
  }
  return [...topics, ...extra].map((t) => {
    const done = t.saved.done.length;
    const firstTry = t.saved.firstTry.length;
    const shown = t.saved.shown.length;
    const slips = Object.values(t.saved.slips).reduce((n, l) => n + l.length, 0);
    const mock = mockFor.get(t.ticketId) ?? { lost: 0, total: 0 };
    const ratios: number[] = [];
    if (done > 0) ratios.push(firstTry / done);
    if (mock.total > 0) ratios.push((mock.total - mock.lost) / mock.total);
    let status: TopicStatus;
    if (ratios.length === 0) status = t.solved ? "done" : "not-started";
    else {
      const r = Math.min(...ratios);
      status = r >= 0.8 ? "strong" : r >= 0.5 ? "shaky" : "weak";
    }
    const bits: string[] = [];
    if (done > 0) bits.push(done < t.stepCount ? `${done} of ${t.stepCount} steps done, ${firstTry} right first time` : `${firstTry} of ${t.stepCount} steps right first time`);
    if (shown > 0) bits.push(`${plural(shown, "answer")} shown`);
    if (mock.total > 0) bits.push(mock.lost > 0 ? `${plural(mock.lost, "mark")} dropped in the mock` : "full marks in the mock");
    const why = bits.length > 0 ? bits.join(", ") : t.solved ? "solved (no step notes in this browser)" : "not tried yet";
    return { ticketId: t.ticketId, title: t.title, topic: t.topic, status, done, firstTry, stepCount: t.stepCount, shown, slips, mockLost: mock.lost, mockTotal: mock.total, why };
  });
}

/** The topic to work on next: the weakest, then a shaky one, then one not started. */
export function nextTopic(rows: TopicRow[]): TopicRow | undefined {
  for (const s of ["weak", "shaky", "not-started"] as const) {
    const pick = rows.filter((r) => r.status === s).sort((a, b) => b.mockLost - a.mockLost || b.slips - a.slips)[0];
    if (pick) return pick;
  }
  return undefined;
}

/**
 * The learner's most frequent named mistakes ("That's the transpose..."), from the walkthroughs
 * and the mock papers passed in, most frequent first.
 */
export function topMistakes(topics: TopicInput[], papers: PaperResult[] = [], limit = 5): MistakeCount[] {
  const counts = new Map<string, MistakeCount>();
  const add = (say: string, ticketId: string, title: string) => {
    if (!say) return;
    const c = counts.get(say) ?? { say, count: 0, ticketId, title };
    counts.set(say, { ...c, count: c.count + 1 });
  };
  for (const t of topics) for (const list of Object.values(t.saved.slips)) for (const say of list) add(say, t.ticketId, t.title);
  for (const { exam, score: last } of papers) {
    for (const q of exam.questions) {
      for (const p of q.parts) {
        const r = last.parts[partKey(q.id, p.id)];
        if (r?.mistake) add(r.mistake, q.practice, q.practiceTitle);
      }
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, limit);
}
