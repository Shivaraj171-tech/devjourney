import { readFileSync } from "node:fs";
import { join } from "node:path";
import { load } from "js-yaml";
import type { Metadata } from "next";
import ArmsFinish from "@/components/arms/ArmsFinish";
import { FINAL_PROJECTS, type ExamItem } from "@/lib/arms/finish";
import { ROAD } from "@/lib/arms/road";
import { projectLinks } from "@/lib/projects/load";

export const metadata: Metadata = {
  title: "Finish the robot arm course · DevJourney",
  description: "An exam on all the modules, two programs from an empty file, and a certificate to print.",
};

export default function FinishPage() {
  const raw = load(readFileSync(join(process.cwd(), "content", "assessment", "arms-exam.yaml"), "utf-8")) as { pass: number; items: (ExamItem & { check: string })[] };
  // `check` is for the tests only.
  const items = raw.items.map(({ id, stop, prompt, choices, answer, explain }) => ({ id, stop, prompt, choices, answer, explain }));
  const projects = projectLinks().filter((p) => (FINAL_PROJECTS as readonly string[]).includes(p.id));
  const modules = Object.fromEntries(ROAD.map((s) => [s.id, s.subject]));
  return <ArmsFinish pass={raw.pass} items={items} projects={projects} modules={modules} />;
}
