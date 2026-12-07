// Exam walkthroughs (walkthrough.yaml, components/Walkthrough.tsx): reading what the learner
// typed and deciding whether a step is right. Pure functions, unit-tested in
// lib/__tests__/walkthrough.test.ts.
//
// Numbers may be typed as plain numbers or small expressions, the way they appear on paper:
// `0.5`, `-1`, `1/2`, `sqrt(3)/2`, `-sqrt(2)/2`, `2*pi`, `2pi`, `pi/4`, `0.3^2`, `1e-3`,
// `30°` (the sign is dropped), `1,000` (thousands) and `0,5` (decimal comma).
// This is a tiny recursive-descent parser, never `eval`.
import type { WalkAnswer, WalkMistake } from "../content/types";

// No trig on purpose: cos(30) is degrees on paper and radians in code, so it is refused rather than misread.
const FUNCS: Record<string, (x: number) => number> = { sqrt: Math.sqrt, abs: Math.abs };
const CONSTS: Record<string, number> = { pi: Math.PI };

/** The value of a typed number or expression, or null if it can't be read. */
export function parseNumber(input: string): number | null {
  let s = input.replace(/\s+/g, "").replace(/−/g, "-").replace(/π/g, "pi").replace(/√/g, "sqrt").replace(/°/g, "").toLowerCase();
  // "1,000" or "12,500.5" is a thousands separator; any other comma is a decimal point ("0,5").
  s = /^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s) ? s.replace(/,/g, "") : s.replace(/,/g, ".");
  if (!s) return null;
  let i = 0;
  const peek = () => s[i];
  function expr(): number {
    let v = term();
    while (peek() === "+" || peek() === "-") {
      const op = s[i++];
      const r = term();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }
  function term(): number {
    let v = unary();
    // Written-out products multiply too, as on paper: 2pi, 3sqrt(2), 2(1 + 1).
    while (peek() === "*" || peek() === "/" || (peek() !== undefined && /[a-z(]/.test(peek()))) {
      const op = peek() === "*" || peek() === "/" ? s[i++] : "*";
      const r = unary();
      v = op === "*" ? v * r : v / r;
    }
    return v;
  }
  // Like on paper: -2^2 is -(2^2), and 2^-1 is 0.5.
  function unary(): number {
    if (peek() === "-") {
      i++;
      return -unary();
    }
    if (peek() === "+") {
      i++;
      return unary();
    }
    return power();
  }
  function power(): number {
    const base = atom();
    if (peek() === "^") {
      i++;
      return base ** unary();
    }
    return base;
  }
  function atom(): number {
    if (peek() === "(") {
      i++;
      const v = expr();
      if (peek() !== ")") throw new Error("missing )");
      i++;
      return v;
    }
    const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(s.slice(i));
    if (num) {
      i += num[0].length;
      return Number(num[0]);
    }
    const word = /^[a-z]+/.exec(s.slice(i));
    if (word) {
      i += word[0].length;
      if (word[0] in CONSTS) return CONSTS[word[0]];
      const f = FUNCS[word[0]];
      if (f && peek() !== undefined) return f(atom());
    }
    throw new Error("unexpected input");
  }
  try {
    const v = expr();
    return i === s.length && Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

/** The text boxes a step needs, in reading order (rows first for a matrix). */
export function cellCount(a: WalkAnswer): number {
  if (a.kind === "number") return 1;
  if (a.kind === "vector") return a.answer.length;
  if (a.kind === "matrix") return a.answer.length * (a.answer[0]?.length ?? 0);
  return 0;
}

function flat(v: number | number[] | number[][]): number[] {
  return Array.isArray(v) ? (v as (number | number[])[]).flat() : [v];
}

export type StepVerdict =
  | { ok: true }
  | { ok: false; reason: "unreadable"; cells: number[] }
  | { ok: false; reason: "wrong"; cells: number[]; mistake?: string };

/**
 * Check what the learner gave for one step. `typed` is one string per box (number, vector,
 * matrix); `picked` is the chosen index for a choice. `cells` lists the boxes that are
 * unreadable or off by more than the tolerance, so the panel can mark just those.
 */
export function checkStep(a: WalkAnswer, typed: string[], picked: number | null, mistakes: WalkMistake[] = []): StepVerdict {
  if (a.kind === "choice") return picked === a.answer ? { ok: true } : { ok: false, reason: "wrong", cells: [] };
  const want = flat(a.answer);
  const got = want.map((_, k) => parseNumber(typed[k] ?? ""));
  const unreadable = got.flatMap((g, k) => (g === null ? [k] : []));
  if (unreadable.length) return { ok: false, reason: "unreadable", cells: unreadable };
  const values = got as number[];
  const off = values.flatMap((g, k) => (Math.abs(g - want[k]) > a.tol ? [k] : []));
  if (off.length === 0) return { ok: true };
  // `also`: other answers that are equally right (e.g. a second valid DH table).
  const alts = (a.also ?? []) as (number | number[] | number[][])[];
  if (alts.some((alt) => flat(alt).every((x, k) => Math.abs(x - values[k]) <= a.tol))) return { ok: true };
  const mistake = mistakes.find((m) => {
    const w = flat(m.answer);
    return w.length === values.length && w.every((x, k) => Math.abs(x - values[k]) <= a.tol);
  });
  return { ok: false, reason: "wrong", cells: off, ...(mistake ? { mistake: mistake.say } : {}) };
}

/** The right answer, written out (shown after "Show me"), e.g. "0.866" or "[0, 1, 0]". */
export function answerText(a: WalkAnswer): string {
  const n = (x: number) => String(Math.round(x * 10000) / 10000);
  if (a.kind === "choice") return a.choices[a.answer];
  if (a.kind === "number") return `${n(a.answer)}${a.unit ? ` ${a.unit}` : ""}`;
  if (a.kind === "vector") return `[${a.answer.map(n).join(", ")}]`;
  return a.answer.map((row) => `[${row.map(n).join(", ")}]`).join("\n");
}
