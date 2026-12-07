"use client";
// Write it out (/exam-room/derive/): full derivations, the way the written paper asks for them.
// Pick a question, start the clock (4.5 minutes a mark, as on a 3-hour, 40-mark paper), write
// it out on paper, then open the model answer and tick the mark-scheme lines you really earned.
// Every attempt is kept in this browser (lib/game/derivations.ts), so a weak one can be tried
// again. The question follows the URL hash (#lagrange-rr).
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Derivation, DerivationSheet } from "@/lib/content/types";
import { budgetMinutes, clock, marksFor, readSheetSaved, summary, writeSheetSaved, type SheetSaved } from "@/lib/game/derivations";
import Icon from "./icons/Icon";
import Markdown from "./Markdown";

type Phase = "reading" | "writing" | "marking" | "marked";

export default function Derivations({ sheet }: { sheet: DerivationSheet }) {
  const [saved, setSaved] = useState<SheetSaved>({});
  const [qid, setQid] = useState(sheet.questions[0]?.id ?? "");
  const [phase, setPhase] = useState<Phase>("reading");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [ticked, setTicked] = useState<number[]>([]);
  const q: Derivation = sheet.questions.find((x) => x.id === qid) ?? sheet.questions[0];

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setSaved(readSheetSaved(sheet.id));
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (sheet.questions.some((x) => x.id === h)) setQid(h);
    });
    return () => cancelAnimationFrame(id);
  }, [sheet]);

  // The clock ticks while writing; it is only a guide, it never stops the attempt.
  useEffect(() => {
    if (phase !== "writing" || startedAt === null) return;
    const t = setInterval(() => setSeconds((Date.now() - startedAt) / 1000), 1000);
    return () => clearInterval(t);
  }, [phase, startedAt]);

  const reset = (next: string) => {
    setQid(next);
    setPhase("reading");
    setStartedAt(null);
    setSeconds(0);
    setTicked([]);
    try {
      history.replaceState(null, "", `#${next}`);
    } catch {
      // no history API: the question still changes
    }
  };

  const start = () => {
    setStartedAt(Date.now());
    setSeconds(0);
    setPhase("writing");
  };
  const reveal = () => {
    if (startedAt !== null) setSeconds((Date.now() - startedAt) / 1000);
    setPhase("marking");
  };
  const toggle = (i: number) => setTicked((t) => (t.includes(i) ? t.filter((x) => x !== i) : [...t, i]));
  const save = () => {
    const got = marksFor(q.rubric, ticked);
    const attempt = { at: new Date().toISOString(), got, total: q.marks, ticked: [...ticked].sort((a, b) => a - b), seconds: Math.round(seconds) };
    const next = { ...saved, [q.id]: [...(saved[q.id] ?? []), attempt] };
    setSaved(next);
    writeSheetSaved(sheet.id, next);
    setPhase("marked");
  };

  const budget = budgetMinutes(q.marks);
  const got = marksFor(q.rubric, ticked);
  const over = seconds > budget * 60;
  const mine = summary(saved[q.id]);

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:py-8" data-testid="derivations">
      <header>
        <p className="text-sm text-slate-300">
          <Link href="/exam-room/" className="underline decoration-signal underline-offset-4">
            Exam room
          </Link>{" "}
          / Write it out
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink">{sheet.title}</h1>
        <p className="mt-2 max-w-[52ch] text-slate-300">{sheet.intro}</p>
      </header>

      <section aria-labelledby="derive-list-title">
        <h2 id="derive-list-title" className="sr-only">
          Questions
        </h2>
        <ul className="divide-y divide-rule border-y border-rule" data-testid="derive-list">
          {sheet.questions.map((x) => {
            const s = summary(saved[x.id]);
            const current = x.id === q.id;
            return (
              <li key={x.id}>
                <button
                  type="button"
                  onClick={() => reset(x.id)}
                  aria-current={current ? "true" : undefined}
                  className={`flex w-full flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-2 py-3 text-left hover:bg-slate-800/60 ${current ? "border-l-2 border-signal pl-3" : ""}`}
                  data-testid={`derive-pick-${x.id}`}
                >
                  <span className="font-semibold text-ink">{x.title}</span>
                  <span className="num text-sm text-slate-300">
                    {x.marks} marks, {budgetMinutes(x.marks)} min{s ? `, best ${s.best}/${s.total}` : ", not tried"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="derive-q-title" className="space-y-4" data-testid="derive-question">
        <div>
          <h2 id="derive-q-title" className="font-display text-2xl text-ink">
            {q.title}
          </h2>
          <p className="num mt-1 text-sm text-slate-300">
            {q.marks} marks, about {budget} minutes on the real paper.{" "}
            {mine ? `Tried ${mine.tries} ${mine.tries === 1 ? "time" : "times"}: best ${mine.best}/${mine.total}, latest ${mine.latest}/${mine.total}.` : ""}
          </p>
        </div>
        <div className="border-l-4 border-rule py-1 pl-4">
          <Markdown text={q.problem} className="max-w-[60ch]" />
        </div>

        {phase === "reading" && (
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={start} className="btn-signal rounded-lg px-4 py-2.5" data-testid="derive-start">
              <Icon name="timer" className="mr-1.5" />
              Start the clock ({budget} min)
            </button>
            <button type="button" onClick={reveal} className="rounded-lg border border-slate-600 px-4 py-2.5 text-slate-200 hover:border-slate-400" data-testid="derive-skip">
              Show the model answer now
            </button>
          </div>
        )}

        {phase === "writing" && (
          <div className="space-y-3" data-testid="derive-writing">
            <p className="text-slate-200">
              <Icon name="pencil" className="mr-1.5" />
              Write the whole derivation on paper. Show each step: method marks are for the steps.
            </p>
            <p className={`num text-2xl ${over ? "text-amber-300" : "text-ink"}`} role="timer" aria-live="off" data-testid="derive-clock">
              {clock(seconds)} <span className="text-base text-slate-300">of {budget}:00</span>
            </p>
            {over && <p className="text-sm text-amber-200">Over the paper&apos;s time for this question. Finish anyway, then note how long it took.</p>}
            <button type="button" onClick={reveal} className="btn-signal rounded-lg px-4 py-2.5" data-testid="derive-reveal">
              I&apos;ve written it: show the model answer
            </button>
          </div>
        )}

        {(phase === "marking" || phase === "marked") && (
          <div className="space-y-5">
            <section aria-labelledby="derive-model-title">
              <h3 id="derive-model-title" className="font-display text-xl text-ink">
                Model answer
              </h3>
              <Markdown text={q.answer} className="mt-2 max-w-[60ch]" />
            </section>
            <fieldset className="space-y-2" data-testid="derive-rubric" disabled={phase === "marked"}>
              <legend className="font-display text-xl text-ink">Mark scheme: tick what your page really shows</legend>
              {q.rubric.map((r, i) => (
                <label key={i} className="flex cursor-pointer items-start gap-3 border-t border-rule py-2">
                  <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[var(--dj-signal)]" checked={ticked.includes(i)} onChange={() => toggle(i)} data-testid={`derive-line-${i}`} />
                  <span className="text-slate-200">
                    {r.text} <span className="num whitespace-nowrap text-slate-300">[{r.marks}]</span>
                  </span>
                </label>
              ))}
            </fieldset>
            {phase === "marking" ? (
              <button type="button" onClick={save} className="btn-signal rounded-lg px-4 py-2.5" data-testid="derive-save">
                Save my mark: {got}/{q.marks}
              </button>
            ) : (
              <div className="space-y-3" data-testid="derive-result">
                <p className="text-lg text-ink">
                  Saved: <strong className="num">{got}/{q.marks}</strong>
                  {seconds > 0 ? <span className="num text-slate-300">, in {clock(seconds)}</span> : null}.
                </p>
                <p className="max-w-[52ch] text-slate-300">
                  {got === q.marks ? "Full marks. Try it again in a few days without looking, to make it stick." : "Redo the lines you missed from a blank page tomorrow, not today: that is what makes it stay."}{" "}
                  The same topic, one step at a time:{" "}
                  <Link href={`/ticket/${q.ticket}/`} className="underline underline-offset-2">
                    {q.ticketTitle}
                  </Link>
                  .
                </p>
                <button type="button" onClick={() => reset(q.id)} className="rounded-lg border border-slate-600 px-4 py-2.5 text-slate-200 hover:border-slate-400" data-testid="derive-again">
                  Try it again
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
