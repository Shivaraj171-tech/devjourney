"use client";
// An exam walkthrough (walkthrough.yaml): a paper-style problem, solved one checked step at a
// time. Each step says what to work out on paper, then asks for the result (a choice, a number,
// a vector or a matrix). The next step opens only when this one is right, so nothing is built
// on a step that didn't land. A first wrong answer shows the step's hint, a known wrong answer
// gets its own note ("that's the transpose"), and after two tries "Show me" reveals the answer
// (the step then doesn't count as right first time). At the end: the full worked answer laid
// out for an examiner, and the Python that checks every number.
// Progress lives in this browser (localStorage), like the stepped lessons; closing the ticket
// goes through the normal progress store (onComplete).
import { useEffect, useMemo, useRef, useState } from "react";
import type { WalkStep, Walkthrough as Walk } from "@/lib/content/types";
import { parseViz, type Frames3DItem } from "@/lib/lab/viz";
import { answerText, cellCount, checkStep, type StepVerdict } from "@/lib/game/walkthrough";
import Frames3DView from "./Frames3DView";
import Markdown from "./Markdown";
import Icon from "@/components/icons/Icon";

type Saved = { done: string[]; firstTry: string[]; shown: string[] };
const EMPTY: Saved = { done: [], firstTry: [], shown: [] };
const keyFor = (id: string) => `devjourney.walkthrough.${id}`;

function readSaved(id: string): Saved {
  try {
    const raw = window.localStorage.getItem(keyFor(id));
    if (!raw) return EMPTY;
    const v = JSON.parse(raw) as Partial<Saved>;
    const list = (x: unknown) => (Array.isArray(x) ? x.filter((d): d is string => typeof d === "string") : []);
    return { done: list(v.done), firstTry: list(v.firstTry), shown: list(v.shown) };
  } catch {
    return EMPTY;
  }
}
function writeSaved(id: string, s: Saved) {
  try {
    window.localStorage.setItem(keyFor(id), JSON.stringify(s));
  } catch {
    /* private mode: the walkthrough still works, it just won't remember */
  }
}

type Props = {
  ticketId: string;
  walk: Walk;
  solved: boolean;
  /** Called once, when the last step is done: how many steps were right on the first try. */
  onComplete: (firstTry: number) => void;
};

export default function Walkthrough({ ticketId, walk, solved, onComplete }: Props) {
  const [saved, setSaved] = useState<Saved>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const s = readSaved(ticketId);
    // A solved ticket whose local notes were cleared shows every step done.
    const id = requestAnimationFrame(() => {
      setSaved(solved && s.done.length < walk.steps.length ? { ...s, done: walk.steps.map((x) => x.id) } : s);
      setLoaded(true);
    });
    return () => cancelAnimationFrame(id);
  }, [ticketId, solved, walk.steps]);

  const figure = useMemo(() => (walk.figure ? (parseViz([walk.figure]).find((v) => v.kind === "frames3d") as Frames3DItem | undefined) : undefined), [walk.figure]);
  const doneCount = walk.steps.filter((s) => saved.done.includes(s.id)).length;
  const current = walk.steps.find((s) => !saved.done.includes(s.id));
  const finished = loaded && !current;

  const completedRef = useRef(false);
  function finishStep(step: WalkStep, firstTry: boolean, shown: boolean) {
    const next: Saved = {
      done: [...saved.done, step.id],
      firstTry: firstTry ? [...saved.firstTry, step.id] : saved.firstTry,
      shown: shown ? [...saved.shown, step.id] : saved.shown,
    };
    setSaved(next);
    writeSaved(ticketId, next);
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
        <section aria-labelledby="walk-problem" className="rounded-lg border border-rule bg-page/40 p-4" data-testid="walk-problem">
          <h3 id="walk-problem" className="mb-2 font-bold text-ink">
            The problem
          </h3>
          <Markdown text={walk.problem} />
        </section>
        {figure && (
          <details className="rounded-lg border border-rule" data-testid="walk-figure">
            <summary className="cursor-pointer px-4 py-2.5 font-semibold text-ink">See the frames in 3D</summary>
            <div className="p-2">
              <Frames3DView item={figure} />
            </div>
          </details>
        )}
        <p className="text-sm text-slate-300">
          Work each step out on paper first, then type the result. Numbers can be decimals or exact forms like <code>sqrt(3)/2</code> or <code>pi/4</code>.
        </p>

        <ol className="space-y-3">
          {walk.steps.map((step, i) => {
            const isDone = saved.done.includes(step.id);
            if (isDone) return <DoneStep key={step.id} n={i + 1} step={step} shown={saved.shown.includes(step.id)} firstTry={saved.firstTry.includes(step.id)} />;
            if (step !== current || !loaded) return null;
            return <ActiveStep key={step.id} n={i + 1} total={walk.steps.length} step={step} onDone={(firstTry, shown) => finishStep(step, firstTry, shown)} />;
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

function DoneStep({ n, step, shown, firstTry }: { n: number; step: WalkStep; shown: boolean; firstTry: boolean }) {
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
    </li>
  );
}

function ActiveStep({ n, total, step, onDone }: { n: number; total: number; step: WalkStep; onDone: (firstTry: boolean, shown: boolean) => void }) {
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
    if (v.reason === "wrong") setTries((t) => t + 1);
  }

  const bad = verdict && !verdict.ok ? new Set(verdict.cells) : new Set<number>();
  const input = (k: number, label: string) => (
    <input
      key={k}
      ref={k === 0 ? (el) => void (firstBox.current = el) : undefined}
      value={typed[k]}
      onChange={(e) => {
        const next = [...typed];
        next[k] = e.target.value;
        setTyped(next);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") check();
      }}
      aria-label={label}
      aria-invalid={bad.has(k) || undefined}
      autoComplete="off"
      spellCheck={false}
      inputMode="text"
      data-testid={`walk-cell-${k}`}
      className={`w-full min-w-0 rounded-md border bg-page px-2 py-1.5 text-center font-mono text-sm text-ink ${bad.has(k) ? "border-fail" : "border-rule focus:border-signal"}`}
    />
  );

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
        {a.kind === "choice" && (
          <div className="space-y-1.5">
            {a.choices.map((c, k) => (
              <button
                key={k}
                ref={k === 0 ? (el) => void (firstBox.current = el) : undefined}
                type="button"
                aria-pressed={picked === k}
                onClick={() => setPicked(k)}
                data-testid={`walk-choice-${k}`}
                className={`block w-full rounded-md border px-3 py-2 text-left text-sm ${picked === k ? "border-signal bg-signal/15 text-ink" : "border-rule hover:border-slate-400"}`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
        {a.kind === "number" && (
          <div className="flex max-w-xs items-center gap-2">
            {input(0, step.ask)}
            {a.unit && <span className="text-sm text-slate-300">{a.unit}</span>}
          </div>
        )}
        {a.kind === "vector" && (
          <div className="grid max-w-md gap-2" style={{ gridTemplateColumns: `repeat(${a.answer.length}, minmax(0, 1fr))` }}>
            {a.answer.map((_, k) => (
              <label key={k} className="text-center text-xs text-slate-300">
                {a.labels?.[k] ?? `component ${k + 1}`}
                <div className="mt-1">{input(k, a.labels?.[k] ?? `component ${k + 1}`)}</div>
              </label>
            ))}
          </div>
        )}
        {a.kind === "matrix" && (
          <div
            className="inline-grid gap-1.5 border-x-2 border-slate-400 px-2 py-1"
            style={{ gridTemplateColumns: `repeat(${a.answer[0].length}, minmax(3.5rem, 5rem))` }}
            data-testid="walk-matrix"
          >
            {a.answer.flatMap((row, r) => row.map((_, c) => input(r * row.length + c, `row ${r + 1}, column ${c + 1}`)))}
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={check} className="btn-signal rounded-lg px-4 py-2" data-testid="walk-check">
          Check
        </button>
        {tries >= 2 && !revealed && (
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
