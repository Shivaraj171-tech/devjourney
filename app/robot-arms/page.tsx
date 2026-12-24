import type { Metadata } from "next";
import Link from "next/link";
import ArmsRoad from "@/components/arms/ArmsRoad";
import { loadRoad } from "@/lib/arms/load";

export const metadata: Metadata = {
  title: "Learn robot arms, from zero · DevJourney",
  description: "Move a robot arm by hand, then learn the maths and write the code, one small step at a time: from two joints to a full pick and place. Free, in the browser.",
};

export default function RobotArmsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">Learn robot arms, from zero</h1>
      <p className="mt-3 max-w-prose text-lg text-slate-200">
        You start by moving an arm with two sliders. At the end you write the code that picks up a box and puts it down somewhere else. Take the stops in order, because each one builds on the last.
      </p>
      <p className="mt-2 text-slate-300">
        Looking something up?{" "}
        <Link href="/notes/" data-testid="road-notes" className="text-ink underline underline-offset-4">
          The notes
        </Link>{" "}
        have the formulas, pictures you can move and free courses for every module.
      </p>
      <ArmsRoad stops={loadRoad()} />
    </div>
  );
}
