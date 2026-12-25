"use client";
// An exam walkthrough (walkthrough.yaml): a paper-style problem, solved one checked step at a
// time. Each step says what to work out on paper, then asks for the result (a choice, a number,
// a vector or a matrix). The next step unfolds when this one is right, so by default nothing
// is built on a step that didn't land, but nothing is locked: later steps are listed by title
// with an Open button. A first wrong answer shows the step's hint, a known wrong answer
// gets its own note ("that's the transpose"), and "Show me" reveals the answer at any time
// (the step then doesn't count as right first time). At the end: the full worked answer laid
// out for an examiner, and the Python that checks every number.
// Pictures (walkthrough.yaml `figures`, drawn by the Lab viewer): the problem's set-up is shown
// with the problem; a step's pictures open once the step is done, so they explain the number
// just found and never give it away. Every number in them comes from the generator that also
// writes `verify`.
// Progress lives in this browser (localStorage), like the stepped lessons; closing the ticket
// goes through the normal progress store (onComplete).
import { useEffect, useMemo, useRef, useState } from "react";
import type { WalkStep, Walkthrough as Walk } from "@/lib/content/types";
import { parseViz } from "@/lib/lab/viz";
import Link from "next/link";
import { answerText, cellCount, checkStep, type StepVerdict } from "@/lib/game/walkthrough";
import { EMPTY_WALK, readWalkSaved, withSlip, writeWalkSaved, type WalkSaved } from "@/lib/game/walkthroughSaved";
import AnswerInput from "./AnswerInput";
import LabViewer from "./LabViewer";
import Markdown from "./Markdown";
import Icon from "@/components/icons/Icon";

type Props = {
  ticketId: string;
  walk: Walk;
  solved: boolean;
  /** Called once, when the last step is done: how many steps were right on the first try. */
  onComplete: (firstTry: number) => void;
};

export default function Walkthrough({ ticketId, walk, solved, onComplete }: Props) {
  const [saved, setSaved] = useState<WalkSaved>(EMPTY_WALK);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const s = readWalkSaved(ticketId);
    // A solved ticket whose local notes were cleared shows every step done.
    const id = requestAnimationFrame(() => {
      setSaved(solved && s.done.length < walk.steps.length ? { ...s, done: walk.steps.map((x) => x.id) } : s);
      setLoaded(true);
    });
    return () => cancelAnimationFrame(id);
  }, [ticketId, solved, walk.steps]);

  const figures = useMemo(() => parseViz(walk.figures), [walk.figures]);
  const lastDone = [...walk.steps].reverse().find((s) => saved.done.includes(s.id))?.id;
  const doneCount = walk.steps.filter((s) => saved.done.includes(s.id)).length;
  const current = walk.steps.find((s) => !saved.done.includes(s.id));
  const finished = loaded && !current;

  // Later steps the learner opened early. They can be done in any order.
  const [opened, setOpened] = useState<string[]>([]);

  const completedRef = useRef(false);
  function finishStep(step: WalkStep, firstTry: boolean, shown: boolean) {
    const next: WalkSaved = {
      ...saved,
      done: [...saved.done, step.id],
      firstTry: firstTry ? [...saved.firstTry, step.id] : saved.firstTry,
      shown: shown ? [...saved.shown, step.id] : saved.shown,
    };
    setSaved(next);
    writeWalkSaved(ticketId, next);
    if (next.done.length >= walk.steps.length && !solved && !completedRef.current) {
      completedRef.current = true;
      onComplete(next.firstTry.length);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-rule bg-panel" data-testid="walkthrough">
      <div className="flex items-center justify-between gap-3 border-b border-rule px-4 py-2.5">
        <h2 className="font-display text-lg font-bold text-ink">Exam walkthrough</h2>
        <span className="text-sm text-slate-300 tabular-nums" data-testid="walk-progress">
          {doneCount} of {walk.steps.length} steps
        </span>
      </div>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 text-[15px] text-slate-200">
        <section aria-labelledby="walk-problem" className="border-l-4 border-rule py-1 pl-4" data-testid="walk-problem">
          <h3 id="walk-problem" className="mb-2 font-bold text-ink">
            The problem
          </h3>
          <Markdown text={walk.problem} />
        </section>
        {figures.length > 0 && (
          <LabViewer
            items={figures}
            layout="narrow"
            testId="walk-figures"
            heading={
              <>
                Picture it<span className="font-normal text-slate-300">: drag to turn a 3D view, press play to replay</span>
              </>
            }
          />
        )}
        <p className="text-sm text-slate-300">
          Work each step out on paper first, then type the result. Numbers can be decimals or exact forms like <code>sqrt(3)/2</code> or <code>pi/4</code>.
        </p>

        <ol className="space-y-3">
          {walk.steps.map((step, i) => {
            const isDone = saved.done.includes(step.id);
            if (isDone)
              // Keyed on `latest`, so a step folds its picture away once the next one is done.
              return <DoneStep key={`${step.id}-${step.id === lastDone}`} n={i + 1} step={step} shown={saved.shown.includes(step.id)} firstTry={saved.firstTry.includes(step.id)} latest={step.id === lastDone} />;
            if (!loaded) return null;
            if (step !== current && !opened.includes(step.id))
              return (
                <li key={step.id} className="flex items-center justify-between gap-3 rounded-lg border border-rule px-4 py-2" data-testid={`walk-step-${step.id}`} data-state="later">
                  <p className="min-w-0 font-semibold text-slate-200">
                    Step {i + 1}: {step.title}
                  </p>
                  <button
                    type="button"
                    onClick={() => setOpened((o) => [...o, step.id])}
                    aria-label={`Open step ${i + 1}: ${step.title}`}
                    data-testid={`walk-open-${step.id}`}
                    className="min-h-8 shrink-0 text-sm font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4"
                  >
                    Open
                  </button>
                </li>
              );
            return (
              <ActiveStep
                key={step.id}
                n={i + 1}
                total={walk.steps.length}
                step={step}
                onDone={(firstTry, shown) => finishStep(step, firstTry, shown)}
                onSlip={(note) => {
                  // Wrong checks feed the exam room's weak-topics report.
                  const next = withSlip(saved, step.id, note);
                  setSaved(next);
                  writeWalkSaved(ticketId, next);
                }}
              />
            );
          })}
        </ol>

        {finished && (
          <section className="space-y-4" data-testid="walk-solution">
            <div className="rounded-lg border border-pass/50 bg-pass/10 p-4">
              <h3 className="font-bold text-ink">
                <Icon name="check" className="mr-1.5" />
                The worked answer, as you&apos;d write it in the exam
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                {saved.firstTry.length} of {walk.steps.length} steps right on the first try.
              </p>
              <div className="mt-3">
                <Markdown text={walk.solution} />
              </div>
            </div>
            <p className="text-sm text-slate-300">
              Ready to try it against the clock?{" "}
              <Link href="/exam-room/" className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4" data-testid="walk-exam-room">
                Open the exam room
              </Link>{" "}
              for a timed mock paper and a list of your weak spots.
            </p>
            <p className="text-sm text-slate-300">
              Lock it in:{" "}
              <Link href={`/exam-room/cards/#${ticketId}`} className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4" data-testid="walk-cards">
                this topic&apos;s flashcards
              </Link>
              .
            </p>
            <details className="rounded-lg border border-rule">
              <summary className="cursor-pointer px-4 py-2.5 font-semibold text-ink">Check every number in Python</summary>
              <div className="px-4 pb-4">
                <Markdown text={"```python\n" + walk.verify.trimEnd() + "\n```"} />
              </div>
            </details>
          </section>
        )}
      </div>
    </div>
  );
}

function DoneStep({ n, step, shown, firstTry, latest }: { n: number; step: WalkStep; shown: boolean; firstTry: boolean; latest: boolean }) {
  const figures = useMemo(() => parseViz(step.figures), [step.figures]);
  // The step just finished shows its picture; earlier ones fold it away (one click to reopen).
  const [open, setOpen] = useState(latest);
  return (
    <li className="rounded-lg border border-rule px-4 py-3" data-testid={`walk-step-${step.id}`} data-state="done">
      <p className="font-semibold text-ink">
        <Icon name="check" className="mr-1.5 text-pass" />
        Step {n}: {step.title}
        <span className="ml-2 text-xs font-normal text-slate-300">{shown ? "answer shown" : firstTry ? "right first time" : "got there"}</span>
      </p>
      <div className="mt-1.5 text-sm">
        <Markdown text={step.explain} />
      </div>
      {figures.length > 0 && (
        <details className="mt-2" open={open} onToggle={(e) => setOpen(e.currentTarget.open)} data-testid={`walk-step-figures-${step.id}`}>
          <summary className="cursor-pointer text-sm font-semibold text-ink">See what this step means</summary>
          <div className="mt-2">{open && <LabViewer items={figures} layout="narrow" testId={`walk-step-viewer-${step.id}`} heading="What you just worked out" />}</div>
        </details>
      )}
    </li>
  );
}

function ActiveStep({ n, total, step, onDone, onSlip }: { n: number; total: number; step: WalkStep; onDone: (firstTry: boolean, shown: boolean) => void; onSlip: (note: string) => void }) {
  const a = step.answer;
  const [typed, setTyped] = useState<string[]>(() => Array(cellCount(a)).fill(""));
  const [picked, setPicked] = useState<number | null>(null);
  const [tries, setTries] = useState(0);
  const [verdict, setVerdict] = useState<StepVerdict | null>(null);
  const [revealed, setRevealed] = useState(false);
  const firstBox = useRef<HTMLInputElement | HTMLButtonElement | null>(null);
  useEffect(() => {
    // A new step: bring it into view, without stealing focus on page load.
    if (n > 1) firstBox.current?.focus({ preventScroll: false });
  }, [n]);

  function check() {
    const v = checkStep(a, typed, picked, step.mistakes);
    setVerdict(v);
    if (v.ok) {
      onDone(tries === 0, false);
      return;
    }
    if (v.reason === "wrong") {
      setTries((t) => t + 1);
      onSlip(v.mistake ?? "");
    }
  }

  const bad = verdict && !verdict.ok ? new Set(verdict.cells) : new Set<number>();

  return (
    <li className="rounded-lg border-2 border-signal/70 px-4 py-3" data-testid={`walk-step-${step.id}`} data-state="active">
      <p className="text-xs font-semibold text-slate-300">
        Step {n} of {total}
      </p>
      <h3 className="font-bold text-ink">{step.title}</h3>
      <div className="mt-2">
        <Markdown text={step.body} />
      </div>
      <p className="mt-3 font-semibold text-ink" id={`ask-${step.id}`}>
        {step.ask}
      </p>

      <div className="mt-2" role="group" aria-labelledby={`ask-${step.id}`}>
        <AnswerInput
          answer={a}
          typed={typed}
          picked={picked}
          onTyped={setTyped}
          onPick={setPicked}
          onEnter={check}
          bad={bad}
          label={step.ask}
          firstRef={firstBox}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={check} className="btn-signal rounded-lg px-4 py-2" data-testid="walk-check">
          Check
        </button>
        {!revealed && (
          <button type="button" onClick={() => setRevealed(true)} className="rounded-lg border border-slate-600 px-3 py-2 text-sm text-ink hover:border-slate-400" data-testid="walk-show">
            Show me the answer
          </button>
        )}
      </div>

      <div aria-live="polite" className="mt-2 space-y-2 text-sm">
        {verdict && !verdict.ok && verdict.reason === "unreadable" && (
          <p className="text-fail" data-testid="walk-feedback">
            {verdict.cells.length === 1 ? "One box" : `${verdict.cells.length} boxes`} can&apos;t be read as a number. Use forms like <code>0.5</code>, <code>-1</code>,{" "}
            <code>sqrt(2)/2</code>.
          </p>
        )}
        {verdict && !verdict.ok && verdict.reason === "wrong" && (
          <div className="rounded-md border border-fail/50 bg-fail/10 p-3" data-testid="walk-feedback">
            <p className="font-semibold text-ink">
              Not yet{a.kind === "matrix" || a.kind === "vector" ? `: ${verdict.cells.length} of ${cellCount(a)} entries are off (outlined).` : "."}
            </p>
            {verdict.mistake ? <p className="mt-1">{verdict.mistake}</p> : <div className="mt-1"><Markdown text={step.hint} /></div>}
          </div>
        )}
        {revealed && (
          <div className="rounded-md border border-rule p-3" data-testid="walk-revealed">
            <p className="font-semibold text-ink">The answer</p>
            <pre className="mt-1 font-mono text-sm whitespace-pre-wrap text-ink">{answerText(a)}</pre>
            <div className="mt-2">
              <Markdown text={step.explain} />
            </div>
            <button type="button" onClick={() => onDone(false, true)} className="mt-2 rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-ink hover:border-slate-400" data-testid="walk-next">
              Got it, next step
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
