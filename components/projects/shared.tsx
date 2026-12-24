"use client";
// Pieces the projects and the playground share: button styles, the Python loading line, and a
// program's own output (prints, a friendly error, drawings).
import Icon from "@/components/icons/Icon";
import LabViewer from "@/components/LabViewer";
import { InlineMarkdown } from "@/components/Markdown";
import { explainResult } from "@/lib/runner/explain";
import { loadingView } from "@/lib/runner/loadProgress";
import type { RunResult } from "@/lib/runner/types";
import type { usePython } from "@/lib/runner/usePython";

export const btn = "min-h-9 rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-100 hover:border-slate-400 disabled:opacity-50";
export const btnMain = "btn-signal min-h-9 rounded-lg px-4 py-2 text-sm disabled:opacity-50";
export const link = "text-ink underline underline-offset-4";

export function PythonStatus({ python }: { python: ReturnType<typeof usePython> }) {
  if (python.state === "ready") return null;
  if (python.state === "failed")
    return (
      <span className="text-sm text-fail" role="alert">
        Python did not finish downloading.{" "}
        <button type="button" className="font-semibold text-ink underline underline-offset-4" onClick={python.retry}>
          Try again
        </button>
      </span>
    );
  const view = loadingView(python.progress);
  return (
    <span className="text-xs text-slate-400" role="status">
      {view.label}… {view.percent}%
    </span>
  );
}

/** More than this much printed text would slow the page down. */
const MAX_PRINT = 20_000;

/** What happened when the learner's file ran from top to bottom. */
export function ProgramOutput({ result }: { result: RunResult }) {
  const r = result.results[0];
  const why = r ? explainResult(r) : null;
  const printed = r?.output ?? "";
  const drew = (result.viz?.length ?? 0) > 0;
  return (
    <div data-testid="program-output" className="space-y-3">
      {result.error && (
        <p className="rounded-lg border border-fail/50 bg-fail/5 p-3 text-sm text-ink" role="alert">
          <Icon name="warning" className="mr-1.5" />
          {result.error}
        </p>
      )}
      {why && (
        <div className="rounded-lg border border-fail/50 bg-fail/5 p-3 text-sm" role="alert" data-testid="program-error">
          <p className="text-ink">
            {why.location && <strong>Line {why.location.line}{why.location.file.includes("/") ? ` of ${why.location.file}` : ""}: </strong>}
            <InlineMarkdown text={why.summary || "Your program stopped here."} />
          </p>
          <p className="mt-1 font-mono text-xs break-words text-slate-200">{r.message}</p>
        </div>
      )}
      {printed && (
        <pre tabIndex={0} aria-label="Printed output" className="max-h-72 overflow-auto rounded-lg border border-rule bg-slate-950/70 p-3 font-mono text-sm text-slate-200">
          {printed.length > MAX_PRINT ? `${printed.slice(0, MAX_PRINT)}\n(and more)` : printed}
        </pre>
      )}
      {result.passed && !printed && !drew && (
        <p className="text-sm text-slate-300">
          Your program ran. It printed nothing and drew nothing, so add a <code>print(...)</code> to see a value.
        </p>
      )}
      {drew && <LabViewer items={result.viz!} layout="narrow" />}
    </div>
  );
}
