"use client";
// /exam-room/: get ready for a manipulators exam.
// 1. Your weak spots: one row per exam walkthrough (content/seasons/s49-exam-practice), rated
//    from what you actually did there (steps right first time, answers shown) and in your last
//    mock paper, plus the mistakes you make most often. Nothing is guessed: no data, no rating.
// 2. Mock papers (content/assessment/mock-exams): a timed paper with marks per part and no hints.
//    Hand it in (or let the clock run out) to see your marks, the worked answer to every
//    question, and the walkthrough to revisit for each mark you dropped.
// Everything lives in this browser (lib/game/walkthroughSaved.ts, lib/game/mockSaved.ts).
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { MockExam, MockPart } from "@/lib/content/types";
import { clockText, nextTopic, partKey, scoreMock, secondsLeft, topicRows, topMistakes, type MockScore, type PaperResult, type PartEntry, type TopicInput, type TopicRow } from "@/lib/game/examReport";
import { EMPTY_MOCK, readMockSaved, startRun, submitRun, writeMockSaved, type MockSaved } from "@/lib/game/mockSaved";
import { answerText, cellCount } from "@/lib/game/walkthrough";
import { readWalkSaved } from "@/lib/game/walkthroughSaved";
import { ticketProgress, useProgress } from "@/lib/progress/store";
import { useIsClient } from "@/lib/useIsClient";
import AnswerInput from "./AnswerInput";
import Markdown from "./Markdown";
import Icon from "./icons/Icon";

export type ExamTopic = { ticketId: string; title: string; topic: string; stepCount: number };

type Props = { topics: ExamTopic[]; mocks: MockExam[] };

const STATUS: Record<TopicRow["status"], { label: string; cls: string }> = {
  weak: { label: "Weak", cls: "border-fail/60 bg-fail/10 text-ink" },
  shaky: { label: "Shaky", cls: "border-signal/60 bg-signal/10 text-ink" },
  strong: { label: "Strong", cls: "border-pass/60 bg-pass/10 text-ink" },
  done: { label: "Done", cls: "border-rule text-slate-300" },
  "not-started": { label: "Not tried", cls: "border-rule text-slate-300" },
};

export default function ExamRoom({ topics, mocks }: Props) {
  const isClient = useIsClient();
  const progress = useProgress();
  const [all, setAll] = useState<Record<string, MockSaved>>({});
  const [paperId, setPaperId] = useState<string | null>(null);
  const [view, setView] = useState<"room" | "paper" | "results">("room");
  // When the room was opened: for the "Resume (12:34 left)" label.
  const [openedAt, setOpenedAt] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const next: Record<string, MockSaved> = {};
      for (const m of mocks) {
        let s = readMockSaved(m.id);
        // A paper whose clock ran out while the tab was closed is handed in as it stood.
        if (s.running && s.running.endsAt <= Date.now()) {
          s = submitRun(s, Date.now());
          writeMockSaved(m.id, s);
        }
        next[m.id] = s;
      }
      setAll(next);
      setOpenedAt(Date.now());
    });
    return () => cancelAnimationFrame(id);
  }, [mocks]);

  const paper = mocks.find((m) => m.id === paperId);
  const saved = (paper && all[paper.id]) || EMPTY_MOCK;
  const update = (s: MockSaved) => {
    if (!paper) return;
    setAll((a) => ({ ...a, [paper.id]: s }));
    writeMockSaved(paper.id, s);
  };

  const last = saved.attempts.at(-1);
  const lastScore = useMemo(() => (paper && last ? scoreMock(paper, last.entries) : undefined), [paper, last]);
  // The report counts each paper's first, cold sitting: a retake partly tests memory of the paper.
  const cold: PaperResult[] = useMemo(
    () => mocks.flatMap((m) => (all[m.id]?.first ? [{ exam: m, score: scoreMock(m, all[m.id].first!.entries) }] : [])),
    [mocks, all],
  );
  if (!isClient) return <div className="p-8 text-center text-slate-400">Opening the exam room…</div>;

  if (paper && view === "paper" && saved.running) {
    return (
      <PaperView
        paper={paper}
        saved={saved}
        onChange={update}
        onSubmit={() => {
          update(submitRun(saved, Date.now()));
          setView("results");
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }
  if (paper && view === "results" && last && lastScore) {
    return <Results paper={paper} entries={last.entries} result={lastScore} onBack={() => setView("room")} />;
  }

  const inputs: TopicInput[] = topics.map((t) => ({ ...t, solved: ticketProgress(progress, t.ticketId).solved, saved: readWalkSaved(t.ticketId) }));
  const rows = topicRows(inputs, cold);
  const next = nextTopic(rows);
  const tried = rows.filter((r) => r.status !== "not-started");
  const untried = rows.filter((r) => r.status === "not-started");
  const mistakes = topMistakes(inputs, cold);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:py-8" data-testid="exam-room">
      <header>
        <p className="text-sm text-slate-300">Manipulators / Exam room</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink">Get exam ready</h1>
        <p className="mt-2 max-w-[52ch] text-slate-300">
          Your weak spots come from what you actually did in the exam walkthroughs and your first sitting of each mock paper. Then sit a mock paper against the clock, with marks per part, like the real thing.
        </p>
      </header>

      <section aria-labelledby="weak-title" className="ticks p-4 sm:p-5" data-testid="weak-spots">
        <h2 id="weak-title" className="font-display text-xl font-bold text-ink">
          Your weak spots
        </h2>
        {next ? (
          <p className="mt-2 text-slate-200" data-testid="weak-next">
            Work on next:{" "}
            <Link href={`/ticket/${next.ticketId}`} className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
              {next.title}
            </Link>{" "}
            <span className="text-slate-300">({next.topic.toLowerCase()}; {next.why}).</span>
          </p>
        ) : (
          <p className="mt-2 text-slate-200" data-testid="weak-next">
            Every topic is strong. Sit a mock paper to check it holds under time pressure.
          </p>
        )}
        {tried.length > 0 && <TopicList rows={tried} />}
        {untried.length > 0 && (
          <details className="mt-4" data-testid="untried-topics">
            <summary className="min-h-8 cursor-pointer text-sm font-semibold text-slate-200">
              {tried.length === 0 ? `All ${untried.length} topics, none tried yet` : `${untried.length} more not tried yet`}
            </summary>
            <TopicList rows={untried} />
          </details>
        )}
        {mistakes.length > 0 && (
          <div className="mt-4" data-testid="top-mistakes">
            <h3 className="font-bold text-ink">The mistakes you make most</h3>
            <ul className="mt-2 space-y-2">
              {mistakes.map((m) => (
                <li key={m.say} className="rounded-md border border-rule px-3 py-2 text-sm">
                  <span className="font-semibold text-ink">{m.count}×</span> {m.say}{" "}
                  <Link href={`/ticket/${m.ticketId}`} className="text-slate-300 underline underline-offset-2">
                    ({m.title})
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section aria-labelledby="study-title" className="grid gap-3 sm:grid-cols-3" data-testid="study-tools">
        <h2 id="study-title" className="sr-only">
          Study tools
        </h2>
        <Link href="/exam-room/cards/" className="rounded-xl border border-rule bg-panel p-4 hover:border-signal" data-testid="cards-link">
          <span className="font-display text-lg font-bold text-ink">
            <Icon name="note" className="mr-1.5" />
            Flashcards
          </span>
          <span className="mt-1 block text-sm text-slate-300">The formulas and facts behind every topic, spaced so the ones you miss come back.</span>
        </Link>
        <Link href="/exam-room/listen/" className="rounded-xl border border-rule bg-panel p-4 hover:border-signal" data-testid="listen-link">
          <span className="font-display text-lg font-bold text-ink">
            <Icon name="speech" className="mr-1.5" />
            Listen
          </span>
          <span className="mt-1 block text-sm text-slate-300">A short episode for every topic, read aloud by your browser. With the transcript.</span>
        </Link>
        <Link href="/exam-room/derive/" className="rounded-xl border border-rule bg-panel p-4 hover:border-signal" data-testid="derive-link">
          <span className="font-display text-lg font-bold text-ink">
            <Icon name="pencil" className="mr-1.5" />
            Write it out
          </span>
          <span className="mt-1 block text-sm text-slate-300">Full derivations on paper, against the clock, marked with a mark scheme. Lagrange and Newton-Euler.</span>
        </Link>
      </section>

      {mocks.map((m) => {
        const s = all[m.id] ?? EMPTY_MOCK;
        const first = s.first ? scoreMock(m, s.first.entries) : null;
        const latest = s.attempts.at(-1);
        const latestScore = latest ? scoreMock(m, latest.entries) : null;
        const open = (v: "paper" | "results") => {
          setPaperId(m.id);
          setView(v);
          window.scrollTo({ top: 0 });
        };
        return (
          <section key={m.id} aria-labelledby={`mock-title-${m.id}`} className="rounded-xl border border-rule bg-panel p-4 sm:p-5" data-testid="mock-card" data-paper={m.id}>
            <h2 id={`mock-title-${m.id}`} className="font-display text-xl font-bold text-ink">
              {m.title}
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              {m.questions.length} questions, {m.total} marks, {m.minutes} minutes
            </p>
            <div className="mt-3 max-w-3xl text-[15px] text-slate-200">
              <Markdown text={m.intro} />
            </div>
            {first && latestScore && (
              <p className="mt-3 text-slate-200" data-testid="mock-last">
                First sitting: <strong className="text-ink">{first.score}/{first.total}</strong>
                {s.sits > 1 && (
                  <>
                    , latest of {s.sits} sittings: <strong className="text-ink">{latestScore.score}/{latestScore.total}</strong>
                  </>
                )}
                .{" "}
                <button type="button" className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4" onClick={() => open("results")} data-testid="mock-review">
                  See the marked paper
                </button>
              </p>
            )}
            {s.sits > 0 && !s.running && (
              <p className="mt-2 text-sm text-slate-300" data-testid="mock-retake-note">
                You&apos;ve seen this paper, so a retake partly tests your memory of it. Your weak spots use the first sitting{mocks.some((o) => !all[o.id]?.first) ? "; sit a paper you haven't seen for a fresh measure." : "."}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {s.running ? (
                <button type="button" className="btn-signal rounded-lg px-4 py-2" onClick={() => open("paper")} data-testid="mock-resume">
                  Resume the paper ({clockText(secondsLeft(s.running.endsAt, openedAt))} left)
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-signal rounded-lg px-4 py-2"
                  onClick={() => {
                    const next = startRun(s, Date.now(), m.minutes);
                    setAll((a) => ({ ...a, [m.id]: next }));
                    writeMockSaved(m.id, next);
                    open("paper");
                  }}
                  data-testid="mock-start"
                >
                  {s.sits > 0 ? "Sit it again (practice)" : "Start the paper"}
                </button>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function PaperView({ paper, saved, onChange, onSubmit }: { paper: MockExam; saved: MockSaved; onChange: (s: MockSaved) => void; onSubmit: () => void }) {
  const run = saved.running!;
  const [now, setNow] = useState(() => Date.now());
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const left = secondsLeft(run.endsAt, now);
  useEffect(() => {
    if (left === 0) onSubmit();
  }, [left, onSubmit]);

  const entry = (key: string, p: MockPart): PartEntry => run.entries[key] ?? { typed: Array(cellCount(p.answer)).fill(""), picked: null };
  const setEntry = (key: string, e: PartEntry) => onChange({ ...saved, running: { ...run, entries: { ...run.entries, [key]: e } } });
  const allParts = paper.questions.flatMap((q) => q.parts.map((p) => ({ key: partKey(q.id, p.id), p })));
  const answered = allParts.filter(({ key }) => {
    const e = run.entries[key];
    return e && (e.picked !== null || e.typed.some((t) => t.trim() !== ""));
  }).length;

  return (
    <div className="mx-auto max-w-4xl px-4 pb-24" data-testid="mock-paper">
      <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-3 border-b border-rule bg-page/95 px-4 py-2.5 backdrop-blur">
        <p className="min-w-0 truncate font-semibold text-ink">{paper.title}</p>
        <p className={`font-mono text-lg tabular-nums ${left < 300 ? "text-fail" : "text-ink"}`} data-testid="mock-clock" role="timer" aria-label={`${clockText(left)} left`}>
          {clockText(left)}
        </p>
      </div>
      <p className="mt-4 text-sm text-slate-300">
        Work on paper, then type the results. No hints until you hand it in. {answered} of {allParts.length} parts answered.
      </p>
      <ol className="mt-4 space-y-6">
        {paper.questions.map((q, qi) => (
          <li key={q.id} className="rounded-xl border border-rule bg-panel p-4 sm:p-5" data-testid={`mock-q-${q.id}`}>
            <h2 className="font-display text-lg font-bold text-ink">
              Q{qi + 1}. {q.title}{" "}
              <span className="text-sm font-normal text-slate-300">({q.parts.reduce((n, p) => n + p.marks, 0)} marks)</span>
            </h2>
            <div className="mt-2 text-[15px] text-slate-200">
              <Markdown text={q.problem} />
            </div>
            <ol className="mt-3 space-y-4">
              {q.parts.map((p) => {
                const key = partKey(q.id, p.id);
                const e = entry(key, p);
                return (
                  <li key={p.id} data-testid={`mock-part-${key}`}>
                    <p className="font-semibold text-ink" id={`ask-${key}`}>
                      ({p.id}) {p.ask} <span className="text-sm font-normal text-slate-300">[{p.marks}]</span>
                    </p>
                    <div className="mt-2" role="group" aria-labelledby={`ask-${key}`}>
                      <AnswerInput
                        answer={p.answer}
                        typed={e.typed}
                        picked={e.picked}
                        onTyped={(typed) => setEntry(key, { ...e, typed })}
                        onPick={(k) => setEntry(key, { ...e, picked: k })}
                        label={p.ask}
                        testIdPrefix={`mock-${q.id}-${p.id}`}
                      />
                    </div>
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
      <div className="mt-6 rounded-xl border border-rule bg-panel p-4" data-testid="mock-submit-box">
        {confirming ? (
          <>
            <p className="font-semibold text-ink">
              Hand in now? {allParts.length - answered > 0 ? `${allParts.length - answered} parts are still blank and score 0.` : "Every part has an answer."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="btn-signal rounded-lg px-4 py-2" onClick={onSubmit} data-testid="mock-confirm">
                Hand it in
              </button>
              <button type="button" className="rounded-lg border border-slate-600 px-4 py-2 text-ink" onClick={() => setConfirming(false)}>
                Keep working
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="btn-signal rounded-lg px-4 py-2" onClick={() => setConfirming(true)} data-testid="mock-submit">
            Hand in the paper
          </button>
        )}
      </div>
    </div>
  );
}

function Results({ paper, entries, result, onBack }: { paper: MockExam; entries: Record<string, PartEntry>; result: MockScore; onBack: () => void }) {
  const dropped = paper.questions.filter((q) => (result.byQuestion[q.id]?.score ?? 0) < (result.byQuestion[q.id]?.total ?? 0));
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:py-8" data-testid="mock-results">
      <header className="rounded-xl border border-rule bg-panel p-4 sm:p-5">
        <p className="text-sm text-slate-300">{paper.title}</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink" data-testid="mock-score">
          {result.score}/{result.total}
        </h1>
        <p className="mt-2 text-slate-200">
          {dropped.length === 0
            ? "Full marks. Sit it again in a few days to make sure it sticks."
            : `Marks dropped in ${dropped.length} of ${paper.questions.length} questions. Each one below links to the walkthrough that takes it a step at a time.`}
        </p>
        <button type="button" onClick={onBack} className="mt-3 rounded-lg border border-slate-600 px-4 py-2 text-ink" data-testid="mock-back">
          Back to the exam room
        </button>
      </header>
      {paper.questions.map((q, qi) => {
        const r = result.byQuestion[q.id];
        return (
          <section key={q.id} className="rounded-xl border border-rule bg-panel p-4 sm:p-5" data-testid={`mock-result-${q.id}`}>
            <h2 className="font-display text-lg font-bold text-ink">
              Q{qi + 1}. {q.title} <span className="font-normal text-slate-300">· {r.score}/{r.total}</span>
            </h2>
            <ul className="mt-3 space-y-2">
              {q.parts.map((p) => {
                const key = partKey(q.id, p.id);
                const pr = result.parts[key];
                const e = entries[key];
                const ok = pr.verdict === "right";
                return (
                  <li key={p.id} className={`rounded-md border px-3 py-2 text-sm ${ok ? "border-pass/50" : "border-fail/50"}`} data-testid={`mock-mark-${key}`} data-verdict={pr.verdict}>
                    <p className="text-ink">
                      <Icon name={ok ? "check" : "cross"} className={`mr-1 ${ok ? "text-pass" : "text-fail"}`} />
                      <strong>({p.id})</strong> {p.ask} <span className="text-slate-300">{pr.got}/{pr.marks}</span>
                    </p>
                    {!ok && (
                      <div className="mt-1 space-y-1 text-slate-200">
                        <p>
                          {pr.verdict === "blank" ? "Not answered." : pr.verdict === "unreadable" ? "A box couldn't be read as a number." : `You wrote: ${p.answer.kind === "choice" ? (e?.picked != null ? p.answer.choices[e.picked] : "") : (e?.typed ?? []).join(", ")}`}
                        </p>
                        {pr.mistake && <p className="font-semibold text-ink">{pr.mistake}</p>}
                        <p>
                          Answer: <span className="font-mono whitespace-pre-wrap">{answerText(p.answer)}</span>
                        </p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            <details className="mt-3 rounded-lg border border-rule">
              <summary className="cursor-pointer px-3 py-2 font-semibold text-ink">The worked answer</summary>
              <div className="px-3 pb-3 text-[15px] text-slate-200">
                <Markdown text={q.solution} />
              </div>
            </details>
            {r.score < r.total && (
              <p className="mt-3 text-sm text-slate-200">
                Revisit:{" "}
                <Link href={`/ticket/${q.practice}`} className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4" data-testid={`mock-revisit-${q.id}`}>
                  {q.practiceTitle}
                </Link>
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}

function TopicList({ rows }: { rows: ReturnType<typeof topicRows> }) {
  return (
    <ul className="mt-2 divide-y divide-rule border-y border-rule">
      {rows.map((r) => (
        <li key={r.ticketId} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5" data-testid={`topic-${r.ticketId}`} data-status={r.status}>
          <span className={`inline-block w-20 rounded-md border px-2 py-0.5 text-center text-xs font-semibold ${STATUS[r.status].cls}`}>{STATUS[r.status].label}</span>
          <Link href={`/ticket/${r.ticketId}`} className="min-w-0 flex-1 font-semibold text-ink hover:underline">
            {r.title}
          </Link>
          <span className="w-full text-sm text-slate-300 sm:w-auto">{r.why}</span>
        </li>
      ))}
    </ul>
  );
}
