"use client";
// Paste testers' results codes (DJP0.…) to see them side by side. Nothing is sent anywhere:
// the codes are decoded in this browser (lib/prototype/session.ts).
import { useState } from "react";
import { decodeMany, encodeSession, summarise, type Summary } from "@/lib/prototype/session";

const STEPS = ["touch", "predict", "explain", "code"] as const;

function mean(xs: number[]): string {
  return xs.length ? (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1) : "–";
}

export default function PrototypeResults() {
  const [text, setText] = useState("");
  const [only, setOnly] = useState("all");
  const sessions = decodeMany(text);
  // The same tester may send a code twice (after Code, after Recall): keep the latest of each.
  const latest = new Map<string, (typeof sessions)[number]>();
  for (const s of sessions) {
    const key = `${s.nickname}|${s.startedAt}`;
    const prev = latest.get(key);
    if (!prev || prev.events.length <= s.events.length) latest.set(key, s);
  }
  const all: Summary[] = [...latest.values()].map(summarise);
  const lessons = [...new Set(all.map((r) => r.lesson))].sort();
  const rows = only === "all" ? all : all.filter((r) => r.lesson === only);
  const byOrder = (o: "touch" | "read") => rows.filter((r) => r.order === o);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Prototype · for the person running the test</p>
      <h1 className="font-display text-3xl font-bold text-ink">Results</h1>
      <p className="mt-2 text-sm text-slate-300">
        Paste every code testers sent you, in any order. Codes are read in this browser only. With 6 to 9 testers these numbers are anecdotes, not evidence: read them next to
        your notes from watching.
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.currentTarget.value)}
        rows={6}
        placeholder="DJP0.…"
        aria-label="Results codes"
        data-testid="results-input"
        className="num mt-3 w-full rounded border border-slate-600 bg-transparent p-2 text-xs text-slate-200"
      />
      {lessons.length > 1 && (
        <label className="mt-2 block text-sm text-slate-300">
          Lesson{" "}
          <select value={only} onChange={(e) => setOnly(e.currentTarget.value)} data-testid="results-lesson" className="rounded border border-slate-600 bg-transparent px-2 py-1 text-slate-100">
            <option value="all">All lessons</option>
            {lessons.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
      )}
      <p className="mt-2 text-sm text-slate-300" data-testid="results-count">
        {rows.length} tester{rows.length === 1 ? "" : "s"} ({byOrder("touch").length} touch first, {byOrder("read").length} read first).
      </p>

      {rows.length > 0 && (
        <>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm" data-testid="results-table">
              <thead className="text-xs text-slate-400">
                <tr>
                  <th className="py-1 pr-3">Tester</th>
                  <th className="pr-3">Lesson</th>
                  <th className="pr-3">Group</th>
                  <th className="pr-3">Order</th>
                  {STEPS.map((s) => (
                    <th key={s} className="pr-3">
                      {s} (min)
                    </th>
                  ))}
                  <th className="pr-3">Goals</th>
                  <th className="pr-3">Predictions</th>
                  <th className="pr-3">Depths</th>
                  <th className="pr-3">Primer</th>
                  <th className="pr-3">Explainer steps</th>
                  <th className="pr-3">Task</th>
                  <th className="pr-3">Runs</th>
                  <th className="pr-3">Solved</th>
                  <th className="pr-3">Recall</th>
                  <th>After (days)</th>
                </tr>
              </thead>
              <tbody className="num text-slate-200">
                {rows.map((r, i) => (
                  <tr key={i} className="border-t border-rule">
                    <td className="py-1 pr-3">{r.nickname}</td>
                    <td className="pr-3">{r.lesson}</td>
                    <td className="pr-3">{r.group}</td>
                    <td className="pr-3">{r.order}</td>
                    {STEPS.map((s) => (
                      <td key={s} className="pr-3">
                        {r.minutes[s] ?? "–"}
                      </td>
                    ))}
                    <td className="pr-3">{r.goals}</td>
                    <td className="pr-3">
                      {r.predictionsRight}/{r.predictionsTotal}
                    </td>
                    <td className="pr-3">{r.depths.join(", ") || "–"}</td>
                    <td className="pr-3">{r.primer ? "yes" : "no"}</td>
                    <td className="pr-3">{r.explainerSteps}</td>
                    <td className="pr-3">{r.task ?? "–"}</td>
                    <td className="pr-3">{r.runs}</td>
                    <td className="pr-3">{r.solved ? "yes" : "no"}</td>
                    <td className="pr-3">
                      {r.recallTotal ? `${r.recallRight}/${r.recallTotal}${r.recallUnsure ? ` (${r.recallUnsure} unsure)` : ""}` : "–"}
                    </td>
                    <td>{r.recallAfterDays ?? "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h2 className="mt-6 font-display text-xl font-bold text-ink">Touch first against read first</h2>
          <dl className="mt-2 grid grid-cols-[auto_auto_auto] gap-x-6 gap-y-1 text-sm" data-testid="results-compare">
            <dt className="text-slate-400" />
            <dd className="text-slate-400">Touch first</dd>
            <dd className="text-slate-400">Read first</dd>
            {(
              [
                ["Solved the code", (r: Summary) => (r.solved ? 1 : 0), "count"],
                ["Predictions right (mean of 3)", (r: Summary) => r.predictionsRight, "mean"],
                ["Recall right (mean of 4)", (r: Summary) => r.recallRight, "mean"],
              ] as const
            ).map(([label, f, kind]) => (
              <div key={label} className="contents">
                <dt className="text-slate-300">{label}</dt>
                {(["touch", "read"] as const).map((o) => {
                  const rs = byOrder(o).filter((r) => kind !== "mean" || label.startsWith("Predictions") || r.recallTotal > 0);
                  return (
                    <dd key={o} className="num text-slate-100">
                      {kind === "count" ? `${rs.filter((r) => f(r)).length} of ${rs.length}` : `${mean(rs.map(f))} (n=${rs.length})`}
                    </dd>
                  );
                })}
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-slate-400">
            Predictions are made before or after reading depending on the order, so they measure different things in the two groups. Compare recall, and what you saw.
          </p>
          <details className="mt-6 text-xs text-slate-400">
            <summary className="cursor-pointer">Raw codes kept (latest per tester)</summary>
            <pre className="mt-2 whitespace-pre-wrap break-all">{[...latest.values()].map(encodeSession).join("\n")}</pre>
          </details>
        </>
      )}
    </div>
  );
}
