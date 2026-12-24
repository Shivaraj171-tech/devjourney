"use client";
// The playground: one file, one Run button, no task. The learner's program is saved in this browser.
import { useState } from "react";
import { flushSync } from "react-dom";
import CodeEditor from "@/components/CodeEditor";
import { EXAMPLES, type Example } from "@/lib/projects/examples";
import { PLAYGROUND_KEY, playTest, readKey, writeKey } from "@/lib/projects/saved";
import type { RunResult } from "@/lib/runner/types";
import { usePython } from "@/lib/runner/usePython";
import { useIsClient } from "@/lib/useIsClient";
import { btn, btnMain, ProgramOutput, PythonStatus } from "./shared";

export default function Playground() {
  // The program is in localStorage, so the editor renders in the browser only.
  return useIsClient() ? <Bench /> : <p className="mt-6 text-slate-300">Loading the editor…</p>;
}

function Bench() {
  const [code, setCode] = useState(() => readKey(PLAYGROUND_KEY) ?? EXAMPLES[0].code);
  const [storageOk, setStorageOk] = useState(true);
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [asking, setAsking] = useState<Example | null>(null);
  const python = usePython();

  const edit = (next: string) => {
    setCode(next);
    setStorageOk(writeKey(PLAYGROUND_KEY, next));
  };
  const open = (ex: Example) => {
    edit(ex.code);
    setResult(null);
    setAsking(null);
  };
  const own = code.trim() !== "" && !EXAMPLES.some((e) => e.code === code);

  const run = async () => {
    if (running || python.state !== "ready") return;
    setRunning(true);
    const r = await python.run({ "main.py": code }, playTest("main.py"));
    setRunning(false);
    if (r) setResult(r);
  };

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Start from an example">
        <span className="text-sm text-slate-300">Start from:</span>
        {EXAMPLES.map((ex) => (
          <button key={ex.id} type="button" className={btn} onClick={() => (own ? setAsking(ex) : open(ex))} data-testid={`example-${ex.id}`}>
            {ex.title}
          </button>
        ))}
      </div>
      {asking && (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink" role="alert" data-testid="example-confirm">
          This replaces the program you wrote.
          <button type="button" className={btn} onClick={() => open(asking)}>
            Replace it
          </button>
          <button type="button" className={btn} onClick={() => setAsking(null)}>
            Keep mine
          </button>
        </p>
      )}
      <div className="mt-3 h-[28rem] overflow-hidden rounded-lg border border-rule" data-testid="playground-editor">
        {/* Render at once: the editor writes `value` back into itself, so a late render erases newer letters. */}
        <CodeEditor path="playground/main.py" value={code} readOnly={false} onChange={(v) => flushSync(() => edit(v))} onRun={run} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className={btnMain} onClick={run} disabled={python.state !== "ready" || running} data-testid="playground-run">
          {running ? "Running…" : "Run"}
        </button>
        <PythonStatus python={python} />
      </div>
      {!storageOk && (
        <p className="mt-2 text-sm text-fail" role="alert">
          This browser isn&apos;t saving your code. Copy it somewhere safe before you leave the page.
        </p>
      )}
      <section aria-labelledby="output" className="mt-5">
        <h2 id="output" className="mb-2 text-xl text-ink">
          Output
        </h2>
        {result && !running ? <ProgramOutput result={result} /> : <p className="text-sm text-slate-300">{running ? "Running…" : "Press Run. What your program prints and draws shows up here."}</p>}
      </section>
    </>
  );
}
