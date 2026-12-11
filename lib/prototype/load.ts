// Reads content/prototypes/<id>/ at build time (server-only, like lib/content/load.ts).
// The Phase 0 prototype lives apart from the seasons so the live course is untouched.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { load as parseYaml } from "js-yaml";
import type { Task } from "./session";

const DIR = join(process.cwd(), "content", "prototypes");

export type ProtoGoal = { id: string; text: string; tip: [number, number] };
export type ProtoPredict = { id: string; q: [number, number]; ask: string; choices: string[]; answer: number; tip: [number, number]; explain: string };
export type ProtoRecall =
  | { id: string; kind: "number"; ask: string; answer: number }
  | { id: string; kind: "choice"; ask: string; choices: string[]; answer: number };

export type ProtoLesson = {
  id: string;
  title: string;
  idea: string;
  lengths: [number, number];
  /** A maths figure for the Explain step, if the lesson has one. */
  explainer: "fk" | "ik" | "line" | null;
  /** The Explain step's refresher button. */
  primerLabel: string;
  intro: string;
  touch: { prompt: string; tolerance: number; goals: ProtoGoal[] };
  predict: { prompt: string; questions: ProtoPredict[] };
  explain: { idea: string; maths: string; proof: string; primer: string };
  code: {
    file: string;
    tasks: Record<Task, { label: string; brief: string; starter: Record<string, string> }>;
  };
  tests: Record<string, string>;
  recall: { delayDays: number; intro: string; questions: ProtoRecall[] };
};

function readTree(dir: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!existsSync(dir)) return out;
  const walk = (d: string) => {
    for (const name of readdirSync(d).sort()) {
      if (name === "__pycache__" || name.startsWith(".")) continue;
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else out[relative(dir, full).split(sep).join("/")] = readFileSync(full, "utf-8");
    }
  };
  walk(dir);
  return out;
}

type Raw = Omit<ProtoLesson, "code" | "tests" | "recall" | "explainer" | "primerLabel"> & {
  explainer?: "fk" | "ik" | "line";
  primer_label?: string;
  code: { file: string; tasks: Record<Task, { label: string; brief: string }> };
  recall: { delay_days: number; intro: string; questions: ProtoRecall[] };
};

/** Every prototype lesson, in course order (the order of LEVEL_1 below, then any others). */
export const LEVEL_1 = ["fk2r", "ik2r", "line2r"];

export function prototypeIds(): string[] {
  const all = readdirSync(DIR).filter((d) => existsSync(join(DIR, d, "lesson.yaml")));
  return [...LEVEL_1.filter((id) => all.includes(id)), ...all.filter((id) => !LEVEL_1.includes(id)).sort()];
}

export function loadPrototype(id: string): ProtoLesson {
  const dir = join(DIR, id);
  const raw = parseYaml(readFileSync(join(dir, "lesson.yaml"), "utf-8")) as Raw;
  const tasks = {} as ProtoLesson["code"]["tasks"];
  for (const task of ["change", "fix", "write"] as const) {
    const starter = readTree(join(dir, "code", task));
    if (!(raw.code.file in starter)) throw new Error(`prototype ${id}: code/${task}/ has no ${raw.code.file}`);
    tasks[task] = { ...raw.code.tasks[task], starter };
  }
  return {
    id: raw.id,
    title: raw.title,
    idea: raw.idea,
    lengths: raw.lengths,
    explainer: raw.explainer ?? null,
    primerLabel: raw.primer_label ?? "Need a refresher on sine and cosine?",
    intro: raw.intro.trim(),
    touch: raw.touch,
    predict: raw.predict,
    explain: raw.explain,
    code: { file: raw.code.file, tasks },
    tests: readTree(join(dir, "tests")),
    recall: { delayDays: raw.recall.delay_days, intro: raw.recall.intro.trim(), questions: raw.recall.questions },
  };
}
