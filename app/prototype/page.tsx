import Link from "next/link";
import { loadPrototype, prototypeIds } from "@/lib/prototype/load";

export const metadata = { title: "Prototype: Level 1, Robot thinking", robots: { index: false } };

export default function PrototypeIndexPage() {
  const lessons = prototypeIds().map(loadPrototype);
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Prototype · not part of the course yet</p>
      <h1 className="font-display text-3xl font-bold text-ink">Level 1: Robot thinking</h1>
      <p className="mt-3 text-slate-300">
        By the end of this level Grabby knows where its hand is, and how to send it anywhere it can reach. Each lesson has five steps: Touch, Predict, Explain, Code
        and Recall.
      </p>
      <ol className="mt-5 space-y-3" data-testid="proto-index">
        {lessons.map((l, i) => (
          <li key={l.id}>
            <Link href={`/prototype/${l.id}/`} className="block rounded-lg border border-rule p-4 hover:border-signal">
              <span className="num text-slate-400">{i + 1}.</span> <span className="font-display text-lg font-bold text-ink">{l.title}</span>
              <span className="mt-1 block text-sm text-slate-300">{l.idea}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
