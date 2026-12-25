// Module 14, calm readings and people nearby.
import { chart, clamp, num, scene, type Figure, type Pt } from "./kit.ts";

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
export const spreadOf = (xs: number[]) => Math.sqrt(mean(xs.map((x) => (x - mean(xs)) ** 2)));

// ---------- the average of the last few (s56-t01) ----------
/** Even chance from a fixed list of numbers, so the picture is the same each time. */
function chances(n: number, seed = 7): number[] {
  let s = seed;
  const next = () => (s = (s * 48271) % 2147483647) / 2147483647;
  return Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(next())) * Math.cos(2 * Math.PI * next()));
}
const PUSH = 100;
/** A force sensor that trembles by 2 N. At moment 100 somebody pushes with 20 N. */
const FORCE = chances(200).map((c, k) => (k >= PUSH ? 20 : 0) + 2 * c);
export const smooth = (xs: number[], n: number) => xs.map((_, k) => mean(xs.slice(Math.max(0, k - n + 1), k + 1)));
/** What n readings give: the trembling before the push (N), and the readings until the average has covered half of it. */
export function calmOrQuick(n: number) {
  const out = smooth(FORCE, n);
  return { out, trembles: spreadOf(out.slice(n - 1, PUSH)), late: out.findIndex((v, k) => k >= PUSH && v >= 10) - PUSH };
}

const calmOrQuickFigure: Figure = {
  id: "calm-or-quick",
  title: "Calm or quick",
  task: "Make the line calm. Then look at how late it notices the push.",
  notice: "More readings make the line calmer, but slowly: four times as many for half the trembling. The delay grows much faster.",
  knobs: [{ id: "n", label: "Readings in the average", min: 1, max: 41, step: 2, start: 5, digits: 0 }],
  draw: ({ n }) => {
    const { out, trembles, late } = calmOrQuick(n);
    const c = chart({ x: [40, 160], y: [-8, 28], xl: "reading number", yl: "force (N)", xt: [40, 100, 160], yt: [0, 20], w: 320 });
    FORCE.forEach((v, k) => c.dot([k, v], "faint", 2.5));
    c.line([[40, 0], [PUSH, 0], [PUSH, 20], [160, 20]], "b", { w: 2, dash: true }).line(out.map((v, k): Pt => [k, v]), "a", { w: 3 });
    return { panels: [c.panel], reading: `The average trembles by ${num(trembles, 1)} N. It is half-way up the push ${late <= 0 ? "at once" : late === 1 ? "one reading late" : `${late} readings late`}.` };
  },
};

// ---------- how much say (s56-t04) ----------
/** The spread of a blend that gives the second sensor this share. */
export const blendSpread = (sa: number, sb: number, share: number) => Math.hypot((1 - share) * sa, share * sb);
export const bestShare = (sa: number, sb: number) => sa ** 2 / (sa ** 2 + sb ** 2);

const howMuchSay: Figure = {
  id: "how-much-say",
  title: "How much say for the second sensor?",
  task: "Find the share with the calmest result. Then make the second sensor better.",
  notice: "The dashed line is the first sensor alone. With a small share the blend lies below it, even when the second sensor is bad. With half of the say, a bad sensor spoils the good one.",
  knobs: [
    { id: "w", label: "Share of the second", min: 0, max: 100, step: 1, start: 50, unit: " %", digits: 0 },
    { id: "b", label: "It trembles by", min: 1, max: 10, step: 1, start: 6, unit: " mm", digits: 0 },
  ],
  draw: ({ w, b }) => {
    const c = chart({ x: [0, 100], y: [0, 10], xl: "share of the second sensor (%)", yl: "the blend trembles by (mm)", xt: [0, 50, 100], yt: [0, 2, 5, 10] });
    c.line([[0, 2], [100, 2]], "mid", { w: 1.5, dash: true }).fn((x) => blendSpread(2, b, x / 100), "a");
    const now = blendSpread(2, b, w / 100);
    c.dot([w, now], now < 2 ? "good" : "bad", 6);
    return { panels: [c.panel], reading: `The first sensor trembles by 2 mm, this blend by ${num(now, 2)} mm. The best share would be ${num(bestShare(2, b) * 100, 0)} %.` };
  },
};

// ---------- the doubt of a Kalman filter (s56-t05) ----------
/** The filter's own spread after each predict and each correct, from 4 mm. A camera of 4 mm. */
export function doubts(step: number, rounds: number): { after: number[]; saw: Pt[] } {
  let s = 4;
  const after = [s];
  const saw: Pt[] = [[0, s]];
  for (let k = 1; k <= rounds; k++) {
    s = Math.hypot(s, step);
    saw.push([k, s]);
    s = (s * 4) / Math.hypot(s, 4);
    saw.push([k, s]);
    after.push(s);
  }
  return { after, saw };
}

const doubtOverTime: Figure = {
  id: "doubt-over-time",
  title: "How sure is the filter?",
  task: "Set the slip to 0. Then raise it step by step.",
  notice: "Each step lifts the doubt, each picture lowers it, and soon the two balance. Without slip nothing lifts it. The doubt sinks towards zero, and the camera loses its say.",
  knobs: [{ id: "q", label: "Slip per step", min: 0, max: 4, step: 0.5, start: 2, unit: " mm", digits: 1 }],
  draw: ({ q }) => {
    const { after, saw } = doubts(q, 30);
    const c = chart({ x: [0, 30], y: [0, 6], xl: "pictures", yl: "the filter's doubt (mm)", xt: [0, 10, 20, 30], yt: [0, 2, 4, 6] });
    c.line([[0, 4], [30, 4]], "mid", { w: 1.5, dash: true }).line(saw, "a", { w: 2 });
    const s = after[30];
    const say = Math.hypot(s, q) ** 2 / (Math.hypot(s, q) ** 2 + 16);
    return { panels: [c.panel], reading: `After 30 pictures the doubt is ${num(s, 2)} mm. The camera, good to 4 mm, has ${num(say * 100, 0)} % of the say.` };
  },
};

// ---------- room to stop (s56-t07) ----------
/** The parts of the safe gap in metres, as in near/gap.py. */
export function gapParts(speed: number, react: number, brakes = 3, walk = 1.6, extra = 0.2) {
  const [walks, rolls] = [walk * (react + speed / brakes), speed * react + speed ** 2 / (2 * brakes)];
  return { walks, rolls, extra, all: walks + rolls + extra };
}

const roomToStop: Figure = {
  id: "room-to-stop",
  title: "How far away must a person be?",
  task: "Double the speed of the arm. Then make the scanner slower.",
  notice: "The person's part is the largest at every speed you can set. They walk on during the whole time the arm needs to react and to brake.",
  knobs: [
    { id: "v", label: "Arm", min: 0.1, max: 2, step: 0.1, start: 0.5, unit: " m/s", digits: 1 },
    { id: "r", label: "Reaction time", min: 0.05, max: 0.5, step: 0.05, start: 0.1, unit: " s", digits: 2 },
  ],
  draw: ({ v, r }) => {
    const p = gapParts(v, r);
    const s = scene(-0.2, 3.85, -0.45, 0.6, undefined, 340);
    let x = 0;
    for (const [len, tone, label] of [[p.rolls, "a", "arm"], [p.extra, "mid", "extra"], [p.walks, "b", "person"]] as const) {
      s.line([[x, 0], [x + len, 0]], tone, { w: 12 });
      s.text([x + len / 2, label === "extra" ? 0.24 : -0.24], label, tone);
      x += len;
    }
    s.line([[0, -0.12], [0, 0.45]], "hi", { w: 3 }).line([[x, -0.12], [x, 0.45]], "b", { w: 3 }).dot([x, 0.5], "b", 6);
    return { panels: [s.panel], reading: `Arm ${num(p.rolls, 2)} m, person ${num(p.walks, 2)} m, extra ${num(p.extra, 2)} m. Together ${num(p.all, 2)} m.` };
  },
};

// ---------- how fast may it touch a hand (s56-t09) ----------
/** v = F / √(k m). body undefined: the hand is clamped, and the whole arm counts. */
export function touchSpeed(force: number, spring: number, arm: number, body?: number) {
  const mass = body === undefined ? arm : 1 / (1 / arm + 1 / body);
  return force / Math.sqrt(spring * mass);
}

const touchSpeedFigure: Figure = {
  id: "touch-speed",
  title: "A free hand and a clamped one",
  task: "Make the arm heavier and watch both lines.",
  notice: "For a free hand the arm's mass hardly matters, because the hand gives way. For a hand against the table it is all that counts, and the speed has to be far lower.",
  knobs: [{ id: "m", label: "What the arm weighs in a bump", min: 2, max: 30, step: 1, start: 15, unit: " kg", digits: 0 }],
  draw: ({ m }) => {
    const free = (x: number) => touchSpeed(280, 75000, x, 0.6);
    const held = (x: number) => touchSpeed(140, 75000, x);
    const c = chart({ x: [2, 30], y: [0, 1.6], xl: "arm (kg)", yl: "highest speed (m/s)", xt: [2, 10, 20, 30], yt: [0, 0.5, 1, 1.5] });
    c.fn(free, "good").fn(held, "bad").dot([m, free(m)], "good", 5).dot([m, held(m)], "bad", 5);
    c.text([22, 1.12], "free", "good").text([22, 0.28], "against the table", "bad");
    return { panels: [c.panel], reading: `Free hand ${num(free(m), 2)} m/s, clamped hand ${num(held(m), 2)} m/s. That is ${num(clamp(free(m) / held(m), 0, 99), 0)} times slower.` };
  },
};

export const M14: Figure[] = [calmOrQuickFigure, howMuchSay, doubtOverTime, roomToStop, touchSpeedFigure];
