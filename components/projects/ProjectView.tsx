"use client";
// A write-it-yourself project: an almost empty file, steps that say what to write, and checks that
// turn each step green. "Run my file" runs the code on its own, for prints and quick tries.
import Link from "next/link";
import { useCallback, useState } from "react";
import { flushSync } from "react-dom";
import CodeEditor from "@/components/CodeEditor";
import LabViewer from "@/components/LabViewer";
import Markdown, { InlineMarkdown } from "@/components/Markdown";
import TestResults from "@/components/TestResults";
import type { Project, ProjectLink } from "@/lib/projects/load";
import { parseSavedProject, playTest, projectKey, readKey, writeKey, type SavedProject } from "@/lib/projects/saved";
import { armsActions } from "@/lib/progress/store";
import type { RunResult } from "@/lib/runner/types";
import { usePython } from "@/lib/runner/usePython";
import { useIsClient } from "@/lib/useIsClient";
import { btn, btnMain, link, ProgramOutput, PythonStatus } from "./shared";

export default function ProjectView({ project, next }: { project: Project; next: ProjectLink | null }) {
  const isClient = useIsClient();
  // The learner's code is in localStorage, so the workspace renders in the browser only.
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-10">
      <p className="text-sm text-slate-300">
        <Link href="/build/" className={link}>
          All projects
        </Link>
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">{project.title}</h1>
      <p className="mt-3 max-w-prose text-lg text-slate-200">{project.goal}</p>
      <p className="mt-3 max-w-prose text-slate-300">
        <InlineMarkdown text={project.story} />
      </p>
      <p className="mt-3 text-sm text-slate-300">
        About {project.minutes} minutes. Good to know first: {project.needs}
      </p>
      {isClient ? <Workspace project={project} next={next} /> : <p className="mt-6 text-slate-300">Loading the editor…</p>}
    </div>
  );
}

function Workspace({ project, next }: { project: Project; next: ProjectLink | null }) {
  const blank = project.starter[project.file];
  const total = project.steps.reduce((n, s) => n + s.checks.length, 0);
  const [saved, setSaved] = useState<SavedProject>(() => parseSavedProject(readKey(projectKey(project.id))) ?? { code: blank, solved: false, hints: 0 });
  const [storageOk, setStorageOk] = useState(true);
  const [ran, setRan] = useState<{ kind: "checks" | "file"; result: RunResult } | null>(null);
  const [running, setRunning] = useState<"checks" | "file" | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const python = usePython();

  const update = useCallback(
    (change: Partial<SavedProject>) =>
      setSaved((old) => {
        const now = { ...old, ...change };
        setStorageOk(writeKey(projectKey(project.id), JSON.stringify(now)));
        return now;
      }),
    [project.id],
  );

  const run = async (kind: "checks" | "file") => {
    if (running || python.state !== "ready") return;
    setRunning(kind);
    const files = { ...project.starter, [project.file]: saved.code };
    const result = await python.run(files, kind === "checks" ? project.tests : playTest(project.file));
    setRunning(null);
    if (!result) return;
    setRan({ kind, result });
    if (kind === "checks" && result.passed) {
      update({ solved: true });
      armsActions.projectDone(project.id);
    }
  };

  const checked = ran?.kind === "checks" && !ran.result.error ? ran.result : null;
  const green = new Set(checked?.results.filter((r) => r.status === "pass").map((r) => r.name));
  const readOnly = Object.entries(project.starter).filter(([f]) => f !== project.file);
  const allHints = saved.hints >= project.hints.length;

  return (
    <>
      <section aria-labelledby="steps" className="mt-8">
        <h2 id="steps" className="text-xl text-ink">
          What to write
        </h2>
        <ol className="mt-3 divide-y divide-rule border-y border-rule" data-testid="project-steps">
          {project.steps.map((s, i) => {
            const done = checked ? s.checks.every((c) => green.has(c)) : saved.solved;
            return (
              <li key={s.title} className="flex gap-3 py-4" data-done={done || undefined}>
                <span aria-hidden className={`grid h-8 w-8 shrink-0 place-items-center rounded-md border-2 font-display font-bold ${done ? "border-pass text-pass" : "border-slate-600 text-slate-300"}`}>
                  {done ? "✓" : i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg text-ink">
                    {s.title}
                    {done && <span className="sr-only"> (done)</span>}
                  </h3>
                  <Markdown text={s.body} className="mt-1 text-slate-200" />
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="your-file" className="mt-8">
        <h2 id="your-file" className="text-xl text-ink">
          Your file: <code className="font-mono text-lg">{project.file}</code>
        </h2>
        {readOnly.map(([name, text]) => (
          <details key={name} className="mt-2 text-sm">
            <summary className="cursor-pointer py-1 text-slate-200">
              Read <code>{name}</code>, which you can import
            </summary>
            <pre tabIndex={0} aria-label={name} className="mt-1 max-h-96 overflow-auto rounded-lg border border-rule bg-slate-950/70 p-3 font-mono text-xs text-slate-200">
              {text}
            </pre>
          </details>
        ))}
        <div className="mt-3 h-[28rem] overflow-hidden rounded-lg border border-rule" data-testid="project-editor">
          <CodeEditor
            path={`project/${project.id}/${project.file}`}
            value={saved.code}
            readOnly={false}
            // Render at once: the editor writes `value` back into itself, so a late render erases newer letters.
            onChange={(code) => flushSync(() => update({ code }))}
            onRun={() => run("checks")}
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" className={btnMain} onClick={() => run("checks")} disabled={python.state !== "ready" || running !== null} data-testid="project-check">
            {running === "checks" ? "Checking…" : "Run the checks"}
          </button>
          <button type="button" className={btn} onClick={() => run("file")} disabled={python.state !== "ready" || running !== null} data-testid="project-run">
            {running === "file" ? "Running…" : "Run my file"}
          </button>
          <button
            type="button"
            className={btn}
            onBlur={() => setConfirmReset(false)}
            onClick={() => {
              if (confirmReset) {
                update({ code: blank });
                setRan(null);
              }
              setConfirmReset(!confirmReset);
            }}
            data-testid="project-reset"
          >
            {confirmReset ? "Really delete my code?" : "Empty the file"}
          </button>
          <PythonStatus python={python} />
        </div>
        {!storageOk && (
          <p className="mt-2 text-sm text-fail" role="alert">
            This browser isn&apos;t saving your code. Copy it somewhere safe before you leave the page.
          </p>
        )}
      </section>

      <section aria-label="Results" className="mt-5" data-testid="project-results">
        {ran?.kind === "file" && running === null ? (
          <ProgramOutput result={ran.result} />
        ) : ran === null && running === null ? (
          <p className="max-w-prose text-sm text-slate-300">
            Write one step, then run the checks. &quot;Run my file&quot; runs your code by itself, so you can print a value and look at it.
          </p>
        ) : (
          <>
            {running !== "file" && <TestResults result={ran?.kind === "checks" ? ran.result : null} running={running === "checks"} total={total} doneText="Every check passes. You wrote this from an empty file." />}
            {running === null && ran?.result.viz && ran.result.viz.length > 0 && (
              <div className="mt-4">
                <LabViewer items={ran.result.viz} layout="narrow" />
              </div>
            )}
          </>
        )}
      </section>

      <section aria-labelledby="stuck" className="mt-8">
        <h2 id="stuck" className="text-xl text-ink">
          Stuck?
        </h2>
        <ol className="mt-2 list-decimal space-y-2 pl-6 text-slate-200" data-testid="project-hints">
          {project.hints.slice(0, saved.hints).map((h) => (
            <li key={h} className="max-w-prose">
              <InlineMarkdown text={h} />
            </li>
          ))}
        </ol>
        {!allHints && (
          <button type="button" className={`${btn} mt-2`} onClick={() => update({ hints: saved.hints + 1 })} data-testid="project-hint">
            Show hint {saved.hints + 1} of {project.hints.length}
          </button>
        )}
        {(saved.solved || allHints) && (
          <details className="mt-3" data-testid="project-solution">
            <summary className="cursor-pointer py-1 text-slate-200">{saved.solved ? "Compare with one way to do it" : "Show one way to do it"}</summary>
            <pre tabIndex={0} aria-label="One way to do it" className="mt-2 max-h-[32rem] overflow-auto rounded-lg border border-rule bg-slate-950/70 p-3 font-mono text-sm text-slate-200">
              {project.solution}
            </pre>
          </details>
        )}
      </section>

      {saved.solved && (
        <p className="mt-8 text-slate-200" data-testid="project-next">
          {next ? (
            <>
              Next project:{" "}
              <Link href={`/build/${next.id}/`} className={link}>
                {next.title}
              </Link>
            </>
          ) : (
            <>
              That was the last project. Now build something of your own in the{" "}
              <Link href="/playground/" className={link}>
                playground
              </Link>
              .
            </>
          )}
        </p>
      )}
    </>
  );
}
