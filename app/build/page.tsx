import type { Metadata } from "next";
import Link from "next/link";
import ProjectList from "@/components/projects/ProjectList";
import { ROAD } from "@/lib/arms/road";
import { projectLinks } from "@/lib/projects/load";

export const metadata: Metadata = {
  title: "Write it yourself · DevJourney",
  description: "Robot arm projects that start from an empty file: kinematics, a solver, a simulator, a controller and a whole pick and place. Free, in the browser.",
};

export default function BuildPage() {
  const projects = projectLinks().map((p) => ({ ...p, subject: ROAD.find((s) => s.id === p.stop)!.subject }));
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">Write it yourself</h1>
      <p className="mt-3 max-w-prose text-lg text-slate-200">
        In the lessons you repair code. Here you start with an empty file and write all of it. Each project says what to build, one step at a time, and the checks tell you when a step works.
      </p>
      <p className="mt-2 text-slate-300">
        No task in mind?{" "}
        <Link href="/playground/" className="text-ink underline underline-offset-4">
          The playground
        </Link>{" "}
        lets you try anything you like with the arm.
      </p>
      <ProjectList projects={projects} />
    </div>
  );
}
