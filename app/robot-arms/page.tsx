import type { Metadata } from "next";
import Link from "next/link";
import ArmsRoad from "@/components/arms/ArmsRoad";
import ReachArm from "@/components/arms/ReachArm";
import { loadRoad } from "@/lib/arms/load";
import { projectLinks } from "@/lib/projects/load";

export const metadata: Metadata = {
  title: "Learn robot arms, from zero · DevJourney",
  description: "Move a robot arm by hand, then learn the maths and write the code, one small step at a time: from two joints to a full pick and place. Free, in the browser.",
};

export default function RobotArmsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
      <ReachArm className="float-right mt-2 ml-10 hidden w-[24rem] pb-10 lg:block" />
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
      <p className="mt-2 text-slate-300">
        Rather write your own code?{" "}
        <Link href="/build/" data-testid="road-build" className="text-ink underline underline-offset-4">
          The projects
        </Link>{" "}
        start from an empty file, and{" "}
        <Link href="/playground/" data-testid="road-playground" className="text-ink underline underline-offset-4">
          the playground
        </Link>{" "}
        has no task at all.
      </p>
      <p className="mt-2 text-slate-300">
        Want a physics simulator?{" "}
        <Link href="/robot-arms/laptop/" data-testid="road-laptop" className="text-ink underline underline-offset-4">
          42 labs for your own laptop
        </Link>{" "}
        go with Modules 1 to 15. The{" "}
        <Link href="/download/" data-testid="road-download" className="text-ink underline underline-offset-4">
          download for your own PC
        </Link>{" "}
        has them and the whole course, ready to run.
      </p>
      <ArmsRoad stops={loadRoad()} projects={projectLinks()} />
    </div>
  );
}
