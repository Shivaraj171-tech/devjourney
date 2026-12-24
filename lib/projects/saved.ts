// What a learner wrote in a project or in the playground, kept in this browser.
// Keys start with prefixes from lib/progress/extras.ts, so backup, restore and reset cover them.

export type SavedProject = {
  code: string;
  /** Every check has passed at least once. */
  solved: boolean;
  /** How many hints are open. */
  hints: number;
};

export const projectKey = (id: string) => `devjourney.project.${id}`;
export const PLAYGROUND_KEY = "devjourney.playground.code";

/** A saved project, or null when there is none or it can't be read. */
export function parseSavedProject(raw: string | null): SavedProject | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<SavedProject> | null;
    if (!v || typeof v.code !== "string") return null;
    return { code: v.code, solved: v.solved === true, hints: typeof v.hints === "number" && v.hints > 0 ? Math.floor(v.hints) : 0 };
  } catch {
    return null;
  }
}

export function readKey(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage is blocked
  }
}

/** False when the browser wouldn't save it (storage blocked or full). */
export function writeKey(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** Runs one file from top to bottom as if it were a check, so its prints, drawings and errors come back. */
export function playTest(file: string): Record<string, string> {
  return { "test_play.py": `def test_your_program():\n    import ${file.replace(/\.py$/, "")}\n` };
}
