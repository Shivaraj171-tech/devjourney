// Reads content/projects/<id>/ at build time (server-only, like lib/content/load.ts).
// A project starts from an almost empty file: steps say what to write, checks say when it works.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { load as parseYaml } from "js-yaml";
import { ROAD } from "@/lib/arms/road";

const DIR = join(process.cwd(), "content", "projects");

export type ProjectStep = { title: string; checks: string[]; body: string };
export type Project = {
  id: string;
  /** The stop on the robot arms road it belongs to (lib/arms/road.ts). */
  stop: string;
  title: string;
  goal: string;
  minutes: number;
  /** The one file the learner writes. */
  file: string;
  needs: string;
  story: string;
  steps: ProjectStep[];
  hints: string[];
  starter: Record<string, string>;
  tests: Record<string, string>;
  /** One way to do it, shown once the learner's own version passes or every hint is open. */
  solution: string;
};
export type ProjectLink = Pick<Project, "id" | "stop" | "title" | "goal" | "minutes">;

function pyFiles(dir: string): Record<string, string> {
  return Object.fromEntries(
    readdirSync(dir)
      .filter((f) => f.endsWith(".py"))
      .sort()
      .map((f) => [f, readFileSync(join(dir, f), "utf-8")]),
  );
}

/** Every project, in the order of the road's stops, shortest first within a stop. */
export function loadProjects(): Project[] {
  const place = (p: Project) => ROAD.findIndex((s) => s.id === p.stop);
  return readdirSync(DIR)
    .map((id) => {
      const dir = join(DIR, id);
      const raw = parseYaml(readFileSync(join(dir, "project.yaml"), "utf-8")) as Omit<Project, "starter" | "tests" | "solution">;
      const project: Project = {
        ...raw,
        starter: pyFiles(join(dir, "starter")),
        tests: pyFiles(join(dir, "tests")),
        solution: readFileSync(join(dir, "solution", raw.file), "utf-8"),
      };
      if (place(project) < 0) throw new Error(`project ${id}: no stop called ${raw.stop} on the road`);
      return project;
    })
    .sort((a, b) => place(a) - place(b) || a.minutes - b.minutes);
}

export function projectLinks(): ProjectLink[] {
  return loadProjects().map(({ id, stop, title, goal, minutes }) => ({ id, stop, title, goal, minutes }));
}
