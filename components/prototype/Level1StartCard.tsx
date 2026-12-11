"use client";
import Link from "next/link";
import { useLevel1Status } from "./useLevel1Status";

const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** The home page's Level 1 card: "Start here" until the learner begins, then where to carry on. */
export default function Level1StartCard({ ids }: { ids: string[] }) {
  const status = useLevel1Status(ids);
  const doneCount = status.filter((s) => s === "done").length;
  const inProgress = status.findIndex((s) => s === "started" || s === "solved");
  const nextIdx = inProgress >= 0 ? inProgress : status.findIndex((s) => s !== "done");
  const started = status.some((s) => s !== "new");
  const allDone = doneCount === ids.length;
  const href = !started || allDone || nextIdx < 0 ? "/prototype/" : `/prototype/${ids[nextIdx]}/`;
  const eyebrow = allDone ? "Level 1 complete" : started ? "Carry on" : "New here? Start here";
  const small = allDone ? "Grabby can reach, aim and draw. Revisit any lesson." : started ? `${doneCount} of ${ids.length} lessons done.` : `Move the arm, guess, see the maths, then write the code. ${WORDS[ids.length] ?? ids.length} lessons, about 30 minutes each.`;
  return (
    <Link href={href} data-testid="start-level1" className="block rounded-lg border border-signal px-3 py-2 hover:bg-white/5 sm:p-4">
      <span className="hidden text-xs font-semibold uppercase tracking-wide text-slate-400 sm:block">{eyebrow}</span>
      <span className="block font-display text-base font-bold text-ink sm:mt-1 sm:text-xl">
        <span className="sm:hidden">{started ? "" : "New here? "}</span>Level 1: Robot thinking
      </span>
      <span className="mt-1 hidden text-sm text-slate-300 sm:block">{small}</span>
    </Link>
  );
}
