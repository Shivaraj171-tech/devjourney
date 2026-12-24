// The end of the robot arms road (/robot-arms/finish/): the exam, the two big projects and the
// certificate. Pure functions and types, unit-tested in lib/__tests__/armsFinish.test.ts.

export type ExamItem = { id: string; /** The module it is about: a stop on the road (lib/arms/road.ts). */ stop: string; prompt: string; choices: string[]; answer: number; explain: string };

/** progress.arms (optional: older saves have none). */
export type ArmsProgress = {
  /** The best try at the exam. */
  exam?: { score: number; total: number; takenAt: string };
  /** Write-it-yourself projects finished, with the day (ISO) each first passed. */
  projects?: Record<string, string>;
};

/** XP for a finished project: as much as a mid-level ticket. */
export const PROJECT_XP = 200;
export const projectsXp = (a: ArmsProgress | undefined) => Object.keys(a?.projects ?? {}).length * PROJECT_XP;

/** The projects the certificate asks for: a whole pick and place, and a way through a cell of posts. */
export const FINAL_PROJECTS = ["whole-job", "past-the-posts"] as const;

export type Marked = { score: number; total: number; /** Modules with a wrong answer, in road order. */ look: string[] };

export function mark(items: ExamItem[], answers: Record<string, number>): Marked {
  const wrong = items.filter((i) => answers[i.id] !== i.answer);
  return { score: items.length - wrong.length, total: items.length, look: [...new Set(wrong.map((i) => i.stop))] };
}

/** Keeps the better try, and of two equal ones the first. */
export function betterExam(old: ArmsProgress["exam"], now: NonNullable<ArmsProgress["exam"]>): NonNullable<ArmsProgress["exam"]> {
  return old && old.score >= now.score ? old : now;
}

export const examPassed = (a: ArmsProgress | undefined, pass: number) => (a?.exam?.score ?? 0) >= pass;

/** The day the last part was done (ISO), or null while something is missing. */
export function armsCertificate(a: ArmsProgress | undefined, pass: number): string | null {
  const days = FINAL_PROJECTS.map((id) => a?.projects?.[id]);
  if (!examPassed(a, pass) || days.some((d) => !d)) return null;
  return [a!.exam!.takenAt, ...(days as string[])].sort().at(-1)!;
}

export function armsShareText(name: string, exam: { score: number; total: number }, url: string): string {
  return `${name === "You" ? "I" : name} finished the DevJourney robot arm course: a pick and place and a motion planner written from an empty file, and ${exam.score}/${exam.total} on the exam. ${url}`;
}
