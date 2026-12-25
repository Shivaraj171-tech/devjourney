"use client";
// A step-by-step lesson (lesson.yaml, lib/content/types.ts SteppedLesson), shown in place of the
// one-page concept.md lesson. The idea: find what the learner already holds, then move one
// reasoning step at a time, and check each step before building on it.
//   1. Warm-up: a few questions on what the lesson builds on. A miss links to the ticket that
//      teaches it (its lesson opens at /ticket/<id>/#lesson). A lesson with no warm-up (the
//      course's first) starts at step 1.
//   2. Steps: each says which earlier step or ticket it builds on, then ends with one check.
//      The next step unfolds once the check is answered right, so by default nothing is built
//      on a step that didn't land. Nothing is locked: every later step is listed by its title
//      with an Open button. A wrong answer points back at what the step builds on.
//   3. "Why do you think so?": an optional note before answering, shown back next to the
//      explanation. Notes and progress stay in this browser (localStorage); the lesson works
//      without it.
//   4. Challenge (optional): one harder check that combines the steps, folded until they are
//      checked or it is opened.
// No XP: the lesson is free, like concept.md. "Read it as one page" still shows concept.md.
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { LessonBasis, Question, SteppedLesson as Lesson } from "@/lib/content/types";
import { shuffledOrder } from "@/lib/game/shuffle";
import Markdown, { InlineMarkdown } from "./Markdown";
import Icon from "@/components/icons/Icon";

// Loaded with the first step that has a figure, so tickets without one don't pay for them.
const LessonFigure = dynamic(() => import("./figures/LessonFigure"), { ssr: false });

type Saved = { warmup: Record<number, number>; warmupDone: boolean; done: string[]; notes: Record<string, string>; challenge: boolean };
const EMPTY: Saved = { warmup: {}, warmupDone: false, done: [], notes: {}, challenge: false };
/** The challenge's id in the list of parts opened early (step ids are slugs). */
const CHALLENGE = "challenge:";
const keyFor = (ticketId: string) => `devjourney.lesson.${ticketId}`;

function readSaved(ticketId: string): Saved {
  try {
    const raw = window.localStorage.getItem(keyFor(ticketId));
    if (!raw) return EMPTY;
    const v = JSON.parse(raw) as Partial<Saved>;
    return {
      warmup: v.warmup && typeof v.warmup === "object" ? v.warmup : {},
      warmupDone: v.warmupDone === true,
      done: Array.isArray(v.done) ? v.done.filter((d) => typeof d === "string") : [],
      notes: v.notes && typeof v.notes === "object" ? v.notes : {},
      challenge: v.challenge === true,
    };
  } catch {
    return EMPTY;
  }
}

function writeSaved(ticketId: string, s: Saved) {
  try {
    window.localStorage.setItem(keyFor(ticketId), JSON.stringify(s));
  } catch {
    // Private mode or storage full: the lesson still works, it just won't remember.
  }
}

export default function SteppedLesson({ ticketId, lesson, onePage }: { ticketId: string; lesson: Lesson; onePage: string | null }) {
  // Rendered on the client only (the lesson opens from a click or the URL hash), so storage can be read up front.
  const [saved, setSaved] = useState<Saved>(() => readSaved(ticketId));
  const [asPage, setAsPage] = useState(false);
  const update = (f: (s: Saved) => Saved) =>
    setSaved((s) => {
      const next = f(s);
      writeSaved(ticketId, next);
      return next;
    });

  // Unfolded: every checked step, the first unchecked one, and any the learner opened early.
  const [opened, setOpened] = useState<string[]>([]);
  const firstOpen = lesson.steps.findIndex((s) => !saved.done.includes(s.id));
  const shown = firstOpen === -1 ? lesson.steps.length : firstOpen + 1;
  const finished = firstOpen === -1;
  // Move focus to a newly opened step (not on load), so keyboard and screen reader users land on it.
  const lastShown = useRef(shown);
  useEffect(() => {
    if (shown > lastShown.current) document.getElementById(`lesson-step-${lesson.steps[shown - 1]?.id}-title`)?.focus();
    lastShown.current = shown;
  }, [shown, lesson.steps]);

  if (asPage && onePage) {
    return (
      <div data-testid="stepped-lesson" data-mode="page">
        <button type="button" onClick={() => setAsPage(false)} className="mb-2 text-xs font-semibold text-ink underline underline-offset-4">
          Back to step by step
        </button>
        <Markdown text={onePage} />
      </div>
    );
  }

  const openEarly = (id: string, titleId: string) => {
    setOpened((o) => [...o, id]);
    // The Open button goes away: move focus to the title of what it opened.
    requestAnimationFrame(() => document.getElementById(titleId)?.focus());
  };

  const hasWarmup = lesson.warmup.questions.length > 0;
  const started = !hasWarmup || saved.warmupDone || saved.done.length > 0;
  return (
    <div data-testid="stepped-lesson" data-mode="steps" data-done={saved.done.length} className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
        <span data-testid="lesson-progress">
          {finished ? `All ${lesson.steps.length} steps checked` : `Step ${Math.min(shown, lesson.steps.length)} of ${lesson.steps.length}`}
        </span>
        {onePage && (
          <button type="button" data-testid="lesson-one-page" onClick={() => setAsPage(true)} className="font-semibold text-ink underline underline-offset-4">
            Read it as one page
          </button>
        )}
      </div>

      {hasWarmup && (
        <section aria-labelledby="lesson-warmup-title" data-testid="lesson-warmup" className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
          <h3 id="lesson-warmup-title" className="text-sm font-semibold text-white">
            Warm-up: what this builds on
          </h3>
          <p className="mt-1 text-xs text-slate-300">
            A few quick questions on what this lesson needs. Miss one and you get a link to the ticket that teaches it.
            {lesson.warmup.intro && ` ${lesson.warmup.intro}`}
          </p>
          <div className="mt-2 space-y-3">
            {lesson.warmup.questions.map((q, qi) => (
              <Check
                key={qi}
                testId={`warmup-${qi}`}
                seed={`${ticketId}:warmup:${qi}`}
                q={q}
                solved={saved.warmup[qi] === q.answer}
                onPick={(c) => update((s) => ({ ...s, warmup: { ...s.warmup, [qi]: c } }))}
                missHelp={
                  <>
                    This comes from{" "}
                    <Link href={`/ticket/${q.review.id}/#lesson`} className="font-semibold text-ink underline underline-offset-4">
                      {q.review.title}
                    </Link>
                    . Its lesson is worth a reread first, or try again.
                  </>
                }
              />
            ))}
          </div>
          {!started && (
            <button
              type="button"
              data-testid="lesson-start"
              onClick={() => update((s) => ({ ...s, warmupDone: true }))}
              className="mt-3 rounded-lg border border-byte/60 px-3 py-1.5 text-sm font-semibold text-ink hover:bg-byte/15"
            >
              Start the lesson
            </button>
          )}
        </section>
      )}

      {lesson.steps.map((step, i) =>
        !(started && i < shown) && !saved.done.includes(step.id) && !opened.includes(step.id) ? (
          <Folded
            key={step.id}
            id={`lesson-step-${step.id}`}
            testId={`lesson-later-${i}`}
            title={`${i + 1}. ${step.title}`}
            onOpen={() => openEarly(step.id, `lesson-step-${step.id}-title`)}
          />
        ) : (
          <section key={step.id} id={`lesson-step-${step.id}`} data-testid={`lesson-step-${i}`} aria-labelledby={`lesson-step-${step.id}-title`} className="scroll-mt-16 space-y-2">
            <h3 id={`lesson-step-${step.id}-title`} tabIndex={-1} className="text-sm font-semibold text-white focus:outline-none">
              {i + 1}. {step.title}
            </h3>
            {step.buildsOn.length > 0 && (
              <p className="text-xs text-slate-300" data-testid="lesson-builds-on">
                Builds on:{" "}
                {step.buildsOn.map((b, k) => (
                  <span key={k}>
                    {k > 0 && "; "}
                    <Basis b={b} />
                  </span>
                ))}
              </p>
            )}
            <Markdown text={step.body} />
            {step.figure && <LessonFigure id={step.figure} />}
            <div className="border-l-2 border-slate-700 py-1 pl-3">
              <Check
                testId={`step-check-${i}`}
                seed={`${ticketId}:${step.id}`}
                q={step.check}
                solved={saved.done.includes(step.id)}
                note={saved.notes[step.id] ?? ""}
                onNote={(text) => update((s) => ({ ...s, notes: { ...s.notes, [step.id]: text } }))}
                onPick={(c) => {
                  if (c === step.check.answer) update((s) => ({ ...s, done: s.done.includes(step.id) ? s.done : [...s.done, step.id] }));
                }}
                missHelp={
                  step.buildsOn.length > 0 ? (
                    <>
                      Reread the step, and check what it builds on: <Basis b={step.buildsOn[0]} />.
                    </>
                  ) : (
                    <>Reread the step and try again.</>
                  )
                }
              />
            </div>
          </section>
        ),
      )}

      {lesson.challenge && !finished && !opened.includes(CHALLENGE) && (
        <Folded id="lesson-challenge" testId="lesson-later-challenge" title="One harder one (optional)" onOpen={() => openEarly(CHALLENGE, "lesson-challenge-title")} />
      )}
      {lesson.challenge && (finished || opened.includes(CHALLENGE)) && (
        <section aria-labelledby="lesson-challenge-title" data-testid="lesson-challenge" className="rounded-xl border border-byte/40 bg-slate-900/60 p-3">
          <h3 id="lesson-challenge-title" tabIndex={-1} className="text-sm font-semibold text-white focus:outline-none">
            One harder one
          </h3>
          <p className="mt-1 mb-2 text-xs text-slate-300">Optional. It puts the steps above together, so take your time.</p>
          <Check
            testId="lesson-challenge-check"
            seed={`${ticketId}:challenge`}
            q={lesson.challenge}
            solved={saved.challenge}
            onPick={(c) => {
              if (c === lesson.challenge?.answer) update((s) => ({ ...s, challenge: true }));
            }}
            missHelp={<>Look back over the steps above; each one holds a piece of the answer.</>}
          />
        </section>
      )}

      {finished && (
        <p data-testid="lesson-finished" className="text-sm text-emerald-300">
          <Icon name="check" className="mr-1" />
          Every step checked. Next, the code.
        </p>
      )}
    </div>
  );
}

/** A part of the lesson that isn't unfolded yet: its title and a button that opens it. */
function Folded({ id, testId, title, onOpen }: { id: string; testId: string; title: string; onOpen: () => void }) {
  return (
    <div id={id} data-testid={testId} className="flex scroll-mt-16 items-center justify-between gap-3 border-t border-slate-800 pt-3">
      <h3 className="min-w-0 text-sm font-semibold text-slate-200">{title}</h3>
      <button type="button" onClick={onOpen} aria-label={`Open: ${title}`} className="min-h-8 shrink-0 text-sm font-semibold text-ink underline underline-offset-4">
        Open
      </button>
    </div>
  );
}

function Basis({ b }: { b: LessonBasis }) {
  if ("step" in b)
    return (
      <a href={`#lesson-step-${b.step}`} className="text-ink underline underline-offset-4">
        {b.title}
      </a>
    );
  return (
    <>
      {b.fact} (
      <Link href={`/ticket/${b.ticket}/#lesson`} className="text-ink underline underline-offset-4">
        {b.title}
      </Link>
      )
    </>
  );
}

/** One multiple-choice check: shuffled choices, feedback, and (for steps) the optional reasoning note. */
function Check({
  q,
  seed,
  testId,
  solved,
  onPick,
  missHelp,
  note,
  onNote,
}: {
  q: Question;
  seed: string;
  testId: string;
  solved: boolean;
  onPick: (choice: number) => void;
  missHelp: React.ReactNode;
  note?: string;
  onNote?: (text: string) => void;
}) {
  const [last, setLast] = useState<number | null>(null);
  const noteId = `${testId}-note`;
  const right = solved || last === q.answer;
  return (
    <div data-testid={testId} data-solved={right}>
      <p className="mb-2 text-sm font-medium text-white">
        <InlineMarkdown text={q.prompt} />
      </p>
      {onNote && !right && (
        <div className="mb-2">
          <label htmlFor={noteId} className="text-xs text-slate-300">
            Why do you think so? Optional, saved on this device only.
          </label>
          <textarea
            id={noteId}
            data-testid={`${testId}-note`}
            value={note}
            onChange={(e) => onNote(e.target.value)}
            rows={2}
            className="mt-1 block w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-sm text-slate-100"
          />
        </div>
      )}
      <div className="space-y-1.5">
        {shuffledOrder(q.choices.length, seed).map((ci) => {
          const state = (right && ci === q.answer) ? "right" : last === ci && ci !== q.answer ? "wrong" : "idle";
          return (
            <button
              key={ci}
              type="button"
              disabled={right}
              data-correct={ci === q.answer}
              onClick={() => {
                setLast(ci);
                onPick(ci);
              }}
              className={`block w-full rounded-lg border px-3 py-2 text-left text-sm transition ${
                state === "right"
                  ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-100"
                  : state === "wrong"
                    ? "border-red-400/60 bg-red-500/10 text-red-100"
                    : "border-slate-700 text-slate-200 hover:border-cyan-400/60 hover:bg-slate-800"
              }`}
            >
              <InlineMarkdown text={q.choices[ci]} />
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {!right && last !== null && <p className="mt-2 text-xs text-red-300">Not quite. {missHelp}</p>}
        {right && (
          <p className="mt-2 text-xs text-emerald-300">
            <Icon name="check" className="mr-1" />
            <InlineMarkdown text={q.explain} />
          </p>
        )}
        {right && note && note.trim() && (
          <p className="mt-1 text-xs text-slate-300" data-testid={`${testId}-your-note`}>
            Your reasoning: <span className="italic">{note}</span>
          </p>
        )}
      </div>
    </div>
  );
}
