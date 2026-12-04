"use client";
// The answer boxes for one walkthrough step or one mock-paper part: buttons for a choice, one
// box for a number, a row for a vector, a bracketed grid for a matrix. Controlled: the parent
// keeps what was typed and decides what is right (lib/game/walkthrough.ts checkStep).
// Test ids: `${prefix}-choice-k`, `${prefix}-cell-k` (rows first), `${prefix}-matrix`.
import type { Ref } from "react";
import type { WalkAnswer } from "@/lib/content/types";

type Props = {
  answer: WalkAnswer;
  typed: string[];
  picked: number | null;
  onTyped: (next: string[]) => void;
  onPick: (k: number) => void;
  /** Enter in a box (e.g. check the step). */
  onEnter?: () => void;
  /** Boxes to outline as wrong or unreadable. */
  bad?: Set<number>;
  /** The label for a single number box. */
  label: string;
  /** The first box or choice, so a new step can take focus. */
  firstRef?: Ref<HTMLInputElement | HTMLButtonElement>;
  testIdPrefix?: string;
  disabled?: boolean;
};

export default function AnswerInput({ answer: a, typed, picked, onTyped, onPick, onEnter, bad = new Set(), label, firstRef, testIdPrefix = "walk", disabled = false }: Props) {
  const box = (k: number, boxLabel: string) => (
    <input
      key={k}
      ref={k === 0 ? (firstRef as Ref<HTMLInputElement>) : undefined}
      value={typed[k] ?? ""}
      disabled={disabled}
      onChange={(e) => {
        const next = [...typed];
        next[k] = e.target.value;
        onTyped(next);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && onEnter) onEnter();
      }}
      aria-label={boxLabel}
      aria-invalid={bad.has(k) || undefined}
      autoComplete="off"
      spellCheck={false}
      inputMode="text"
      data-testid={`${testIdPrefix}-cell-${k}`}
      className={`w-full min-w-0 rounded-md border bg-page px-2 py-1.5 text-center font-mono text-sm text-ink disabled:opacity-70 ${bad.has(k) ? "border-fail" : "border-rule focus:border-signal"}`}
    />
  );

  if (a.kind === "choice") {
    return (
      <div className="space-y-1.5">
        {a.choices.map((c, k) => (
          <button
            key={k}
            ref={k === 0 ? (firstRef as Ref<HTMLButtonElement>) : undefined}
            type="button"
            disabled={disabled}
            aria-pressed={picked === k}
            onClick={() => onPick(k)}
            data-testid={`${testIdPrefix}-choice-${k}`}
            className={`block w-full rounded-md border px-3 py-2 text-left text-sm disabled:opacity-70 ${picked === k ? "border-signal bg-signal/15 text-ink" : "border-rule hover:border-slate-400"}`}
          >
            {c}
          </button>
        ))}
      </div>
    );
  }
  if (a.kind === "number") {
    return (
      <div className="flex max-w-xs items-center gap-2">
        {box(0, label)}
        {a.unit && <span className="text-sm text-slate-300">{a.unit}</span>}
      </div>
    );
  }
  if (a.kind === "vector") {
    return (
      <div className="grid max-w-md gap-2" style={{ gridTemplateColumns: `repeat(${a.answer.length}, minmax(0, 1fr))` }}>
        {a.answer.map((_, k) => (
          <label key={k} className="text-center text-xs text-slate-300">
            {a.labels?.[k] ?? `component ${k + 1}`}
            <div className="mt-1">{box(k, a.labels?.[k] ?? `component ${k + 1}`)}</div>
          </label>
        ))}
      </div>
    );
  }
  const cols = a.answer[0].length;
  return (
    <div
      className="inline-grid max-w-full gap-1.5 border-x-2 border-slate-400 px-2 py-1"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(3.5rem, 5rem))` }}
      data-testid={`${testIdPrefix}-matrix`}
    >
      {a.answer.flatMap((row, r) => row.map((_, c) => box(r * row.length + c, `row ${r + 1}, column ${c + 1}`)))}
    </div>
  );
}
