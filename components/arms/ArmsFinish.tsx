"use client";
// /robot-arms/finish/: the exam (all questions on one page, as often as you like), the two
// programs from an empty file, and the printable certificate once all three are done.
import Link from "next/link";
import { useRef, useState } from "react";
import ShareButton from "@/components/ShareButton";
import { OrbitMark } from "@/components/TopBar";
import { armsCertificate, armsShareText, examPassed, mark, type ExamItem, type Marked } from "@/lib/arms/finish";
import { currentSiteUrl } from "@/lib/basePath";
import { shuffledOrder } from "@/lib/game/shuffle";
import type { ProjectLink } from "@/lib/projects/load";
import { actions, armsActions, useProgress } from "@/lib/progress/store";
import { useIsClient } from "@/lib/useIsClient";

type Props = { pass: number; items: ExamItem[]; projects: ProjectLink[]; modules: Record<string, string> };
const link = "text-ink underline decoration-signal decoration-2 underline-offset-4";

export default function ArmsFinish({ pass, items, projects, modules }: Props) {
  const progress = useProgress();
  const isClient = useIsClient();
  const arms = isClient ? progress.arms : undefined;
  const passed = examPassed(arms, pass);
  const earned = armsCertificate(arms, pass);
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <p className="text-sm text-slate-300 print:hidden">
        <Link href="/robot-arms/" className={link}>
          The robot arms road
        </Link>
      </p>
      <div className="print:hidden">
        <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">Finish the robot arm course</h1>
        <p className="mt-3 max-w-prose text-lg text-slate-200">Pass the exam, write two programs from an empty file, and the certificate is yours. You can try each part as often as you like.</p>
        <ol className="mt-6 divide-y divide-rule border-y border-rule" data-testid="finish-parts">
          <Part done={passed} n={1} title="The exam">
            {items.length} questions, two from each module. You need {pass}.{arms?.exam && ` Your best so far is ${arms.exam.score}.`}
          </Part>
          {projects.map((p, i) => (
            <Part key={p.id} done={!!arms?.projects?.[p.id]} n={i + 2} title={p.title}>
              {p.goal}{" "}
              <Link href={`/build/${p.id}/`} className={link}>
                Open the project
              </Link>
            </Part>
          ))}
        </ol>
      </div>
      {earned && arms?.exam && <Certificate day={earned} exam={arms.exam} name={progress.playerName} />}
      <Exam pass={pass} items={items} modules={modules} />
    </div>
  );
}

function Part({ done, n, title, children }: { done: boolean; n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-3 py-4" data-done={done || undefined}>
      <span aria-hidden className={`grid h-8 w-8 shrink-0 place-items-center rounded-md border-2 font-display font-bold ${done ? "border-pass text-pass" : "border-slate-600 text-slate-300"}`}>
        {done ? "✓" : n}
      </span>
      <div>
        <h2 className="text-lg text-ink">
          {title}
          {done && <span className="sr-only"> (done)</span>}
        </h2>
        <p className="text-slate-300">{children}</p>
      </div>
    </li>
  );
}

function Exam({ pass, items, modules }: Omit<Props, "projects">) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<Marked | null>(null);
  const top = useRef<HTMLHeadingElement>(null);
  const open = items.length - Object.keys(answers).length;
  const ok = result !== null && result.score >= pass;

  const hand = () => {
    const r = mark(items, answers);
    setResult(r);
    armsActions.exam({ score: r.score, total: r.total, takenAt: new Date().toISOString() });
    top.current?.focus();
  };

  return (
    <section aria-labelledby="exam" className="mt-10 print:hidden">
      <h2 id="exam" ref={top} tabIndex={-1} className="scroll-mt-20 font-display text-2xl font-bold text-ink">
        The exam
      </h2>
      {result ? (
        <div role="status" className="mt-3 border-l-2 border-signal pl-3" data-testid="exam-result">
          <p className={`text-lg font-semibold ${ok ? "text-pass" : "text-ink"}`}>
            {result.score} of {result.total}. {ok ? "Passed." : `You need ${pass}.`}
          </p>
          {result.look.length > 0 && (
            <p className="mt-1 text-slate-200">
              Worth another look:{" "}
              {result.look.map((id, i) => (
                <span key={id}>
                  {i > 0 && ", "}
                  <Link href={`/notes/${id}/`} className={link}>
                    {modules[id]}
                  </Link>
                </span>
              ))}
              .
            </p>
          )}
          {!ok && <p className="mt-1 text-slate-300">The right answers appear once you pass, so the next try is a real one.</p>}
          <button
            type="button"
            data-testid="exam-again"
            className="mt-3 rounded-lg border border-slate-600 px-4 py-2 font-semibold text-ink hover:border-slate-400"
            onClick={() => {
              setResult(null);
              setAnswers({});
              top.current?.focus();
            }}
          >
            Take it again
          </button>
        </div>
      ) : (
        <p className="mt-2 max-w-prose text-slate-300">Pen and paper are allowed, and so are the notes. Nothing is marked before you hand it in.</p>
      )}
      <ol className="mt-6 space-y-6">
        {items.map((q, n) => (
          <li key={q.id}>
            <fieldset disabled={result !== null} data-testid={`exam-${q.id}`}>
              <legend className="text-slate-100">
                <span className="num mr-2 font-semibold">{n + 1}.</span>
                {q.prompt}
              </legend>
              <div className="mt-2 space-y-1">
                {shuffledOrder(q.choices.length, `arms-exam:${q.id}`).map((c) => (
                  <label key={c} className="flex min-h-9 cursor-pointer items-start gap-2 rounded px-2 py-1.5 text-slate-200 hover:bg-slate-800">
                    <input type="radio" name={q.id} value={c} checked={answers[q.id] === c} onChange={() => setAnswers((a) => ({ ...a, [q.id]: c }))} className="mt-1 accent-[var(--dj-signal)]" />
                    <span>
                      {q.choices[c]}
                      {ok && c === q.answer && <strong className="ml-2 font-semibold text-pass">Right</strong>}
                    </span>
                  </label>
                ))}
              </div>
              {ok && <p className="mt-1 px-2 text-sm text-slate-300">{q.explain}</p>}
            </fieldset>
          </li>
        ))}
      </ol>
      {!result && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" onClick={hand} disabled={open > 0} data-testid="exam-hand-in" className="btn-signal rounded-xl px-6 py-3 disabled:cursor-not-allowed disabled:opacity-60">
            Hand it in
          </button>
          <span className="text-sm text-slate-300">{open > 0 ? `${open} still open` : "Every question has an answer."}</span>
        </div>
      )}
    </section>
  );
}

function Certificate({ day, exam, name }: { day: string; exam: { score: number; total: number }; name: string }) {
  const [typed, setTyped] = useState("");
  const named = name !== "You";
  return (
    <section aria-labelledby="arms-certificate" className="mt-8">
      <div className="slip-lift">
        <article data-testid="arms-certificate" className="slip relative rounded-sm px-6 sm:px-10 print:text-black">
          <p className="flex items-center gap-2 font-display font-bold text-paper-ink">
            <OrbitMark className="h-6 w-6" ink="bg-paper-ink" />
            DevJourney
          </p>
          <h2 id="arms-certificate" className="mt-4 text-3xl leading-tight font-black text-paper-ink">
            Robot arms, from zero to a planned move
          </h2>
          <p className="mt-5 text-sm text-paper-muted">This says that</p>
          <p className="mt-1 font-display text-2xl font-bold text-paper-ink">{named ? name : "Your name here"}</p>
          <p className="mt-3 text-paper-ink">
            wrote a whole pick and place and a planner that finds its way past posts, both from an empty file, and got {exam.score} of {exam.total} in an exam on kinematics, trajectories, dynamics, control, grasping, planning and cameras.
          </p>
          <div className="slip-rule mt-6" />
          <p className="mt-4 text-sm text-paper-muted">
            {new Date(day).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}. Made in your browser from your own progress. Nobody watched the exam.
          </p>
        </article>
      </div>
      {!named && (
        <form
          className="mt-3 flex flex-wrap items-center gap-2 print:hidden"
          onSubmit={(e) => {
            e.preventDefault();
            actions.setName(typed);
          }}
        >
          <label htmlFor="arms-name" className="text-sm text-slate-300">
            Name on the certificate
          </label>
          <input id="arms-name" value={typed} onChange={(e) => setTyped(e.target.value)} maxLength={24} className="min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-950 px-3 py-1.5 text-sm text-ink" />
          <button className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-ink">Save</button>
        </form>
      )}
      <div className="mt-3 flex flex-wrap gap-2 print:hidden">
        <ShareButton getText={() => armsShareText(name, exam, currentSiteUrl())} testId="arms-share" label="Share it" />
        <button type="button" onClick={() => window.print()} className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-ink hover:bg-slate-800">
          Print
        </button>
      </div>
    </section>
  );
}
