import Level1Index from "@/components/prototype/Level1Index";
import { loadPrototype, prototypeIds } from "@/lib/prototype/load";

export const metadata = { title: "Level 1: Robot thinking" };

export default function PrototypeIndexPage() {
  const lessons = prototypeIds().map(loadPrototype);
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Start here</p>
      <h1 className="font-display text-3xl font-bold text-ink">Level 1: Robot thinking</h1>
      <p className="mt-3 text-slate-300">
        By the end Grabby knows where its hand is, how to send it anywhere it can reach, and how to move it in a straight line. Take the lessons in order. Every lesson has five steps: Touch, Predict, Explain, Code
        and Recall.
      </p>
      <Level1Index lessons={lessons.map((l) => ({ id: l.id, title: l.title, idea: l.idea }))} />
    </div>
  );
}
