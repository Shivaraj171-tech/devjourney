import type { Metadata } from "next";
import Link from "next/link";
import Playground from "@/components/projects/Playground";

export const metadata: Metadata = {
  title: "Playground · DevJourney",
  description: "Write any Python you like and watch a robot arm do it, in the browser.",
};

const code = "rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[0.9em] text-amber-200";

export default function PlaygroundPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-10">
      <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">Playground</h1>
      <p className="mt-3 max-w-prose text-lg text-slate-200">Write any Python you like and watch the arm do it. There is no task and nothing to pass. Your program is saved in this browser.</p>
      <Playground />
      <section className="mt-10">
        <h2 className="text-xl text-ink">What you can draw</h2>
        <p className="mt-2 max-w-prose text-slate-200">
          Begin with <code className={code}>from lab import viz</code>. Angles are in radians and lengths in metres.
        </p>
        <dl className="mt-3 space-y-3 text-slate-200">
          <div>
            <dt>
              <code className={code}>viz.arm(frames, lengths, target=(x, y))</code>
            </dt>
            <dd className="mt-1">A flat arm. Each frame is a list with one angle per joint.</dd>
          </div>
          <div>
            <dt>
              <code className={code}>viz.chart(name, xs, ys, label=&quot;...&quot;)</code>
            </dt>
            <dd className="mt-1">A line chart. Use the same name again to add another line.</dd>
          </div>
          <div>
            <dt>
              <code className={code}>viz.arm3d(frames)</code>
            </dt>
            <dd className="mt-1">A 3D arm. Each frame is a list of 4x4 matrices, one per joint, from link to link.</dd>
          </div>
        </dl>
        <p className="mt-4 text-slate-300">
          Want something to aim for?{" "}
          <Link href="/build/" className="text-ink underline underline-offset-4">
            Pick a project
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
