// Module 15, a joint to spare. The same three links as spare/arm.py.
import { chart, clamp, deg, num, rad, scene, twoLinkIk, type Figure, type P3, type Pt } from "./kit.ts";

const LINKS = [0.5, 0.4, 0.3];
type Rows = [P3, P3];
export function places(q: P3): Pt[] {
  let [a, x, y] = [0, 0, 0];
  return [[0, 0], ...LINKS.map((l, i): Pt => {
    a += q[i];
    x += l * Math.cos(a);
    y += l * Math.sin(a);
    return [x, y];
  })];
}
/** How each joint moves one place of the arm: 3 is the hand, 2 the second elbow. */
export function rows(q: P3, place = 3): Rows {
  const all = places(q);
  const p = all[place];
  const before = [0, 1, 2].map((i) => (i < place ? all[i] : p));
  return [before.map((b) => b[1] - p[1]) as P3, before.map((b) => p[0] - b[0]) as P3];
}
const by = (f: (i: number) => number): P3 => [f(0), f(1), f(2)];
export const times = (J: Rows, s: P3): Pt => [J[0][0] * s[0] + J[0][1] * s[1] + J[0][2] * s[2], J[1][0] * s[0] + J[1][1] * s[1] + J[1][2] * s[2]];
/** The joint speeds with the smallest sum of cost · speed² that give the hand the speed v. */
export function least(J: Rows, v: Pt, costs: P3 = [1, 1, 1]): P3 {
  const w: Rows = [by((i) => J[0][i] / costs[i]), by((i) => J[1][i] / costs[i])];
  const [xx, xy, yy] = [times(J, w[0])[0], times(J, w[1])[0], times(J, w[1])[1]];
  const size = xx * yy - xy * xy;
  const [a, b] = [(yy * v[0] - xy * v[1]) / size, (xx * v[1] - xy * v[0]) / size];
  return by((i) => a * w[0][i] + b * w[1][i]);
}
/** The job, and a wish as far as the hand doesn't notice it. */
export function withWish(J: Rows, v: Pt, wish: P3): P3 {
  const [job, harm] = [least(J, v), least(J, times(J, wish))];
  return by((i) => job[i] + wish[i] - harm[i]);
}
const START: P3 = [1.5, -1.8, 1.0];
const HAND = places(START)[3];
const DT = 0.02;
const LAP = 4;
const circle = (t: number): { place: Pt; speed: Pt } => {
  const w = (2 * Math.PI) / LAP;
  const [c, s] = [Math.cos(w * t), Math.sin(w * t)];
  return { place: [HAND[0] - 0.12 + 0.12 * c, HAND[1] + 0.12 * s], speed: [-0.12 * w * s, 0.12 * w * c] };
};
/** Drive the circle with a wish and return every pose. */
export function laps(n: number, wish: (q: P3) => P3): P3[] {
  const way: P3[] = [START];
  for (let k = 0; k < Math.round((n * LAP) / DT); k++) {
    const q = way[way.length - 1];
    const { place, speed } = circle(k * DT);
    const h = places(q)[3];
    const s = withWish(rows(q), [speed[0] + 5 * (place[0] - h[0]), speed[1] + 5 * (place[1] - h[1])], wish(q));
    way.push(by((i) => q[i] + s[i] * DT));
  }
  return way;
}
const none = (): P3 => [0, 0, 0];
const homeWish = (q: P3): P3 => by((i) => 2 * (START[i] - q[i]));
const LOOP = Array.from({ length: 61 }, (_, k) => circle((k * LAP) / 60).place);
const view = (title?: string, w = 300) => scene(-0.3, 0.95, -0.1, 0.85, title, w);

// ---------- the elbows walk (s57-t02) ----------
/** The pose in which the last link points `turn` degrees and the hand stays where it is. */
export function samePlace(turn: number): P3 | null {
  const second: Pt = [HAND[0] - LINKS[2] * Math.cos(rad(turn)), HAND[1] - LINKS[2] * Math.sin(rad(turn))];
  const q = twoLinkIk(second, true);
  return q && [q[0], q[1], rad(turn) - q[0] - q[1]];
}
const quietWalk: Figure = {
  id: "quiet-walk",
  title: "The hand rests, the elbows walk",
  task: "Press Play and watch the hand.",
  notice: "All three joints turn, and the hand stays on its spot. These poses form a single line, because there is one joint to spare.",
  knobs: [{ id: "t", label: "Direction of the last link", min: -40, max: 120, step: 5, start: 40, unit: "°", digits: 0 }],
  play: { knob: "t", seconds: 5 },
  draw: ({ t }) => {
    const s = view(undefined, 320);
    for (const other of [-40, 0, 40, 80, 120]) s.line(places(samePlace(other)!), "faint", { w: 2 });
    const q = samePlace(t)!;
    s.arm(places(q)).dot(HAND, "good", 8, true);
    return { panels: [s.panel], reading: `Joints at ${num(deg(q[0]), 0)}°, ${num(deg(q[1]), 0)}° and ${num(deg(q[2]), 0)}°. The hand is at (${num(HAND[0], 2)}, ${num(HAND[1], 2)}) each time.` };
  },
};

// ---------- the job and a wish (s57-t03) ----------
/** One second along a line at 10 cm/s, with a wish for joint 1. Returns the hand's way and the last pose. */
export function lineWithWish(wish: number, clean: boolean): { way: Pt[]; q: P3 } {
  let q = START;
  const way: Pt[] = [HAND];
  for (let k = 0; k < 100; k++) {
    const J = rows(q);
    const extra: P3 = [wish, 0, 0];
    const s = clean ? withWish(J, [0.1, 0], extra) : by((i) => least(J, [0.1, 0])[i] + extra[i]);
    q = by((i) => q[i] + s[i] * 0.01);
    way.push(places(q)[3]);
  }
  return { way, q };
}
const jobAndWish: Figure = {
  id: "job-and-wish",
  title: "A line, and a wish on top",
  task: "Make the wish larger, and compare the two arms.",
  notice: "Both arms get the same wish for joint 1. Added just like that, it carries the hand off its line. With the harm taken off, the elbows still move and the hand draws its line.",
  knobs: [{ id: "w", label: "Wish for joint 1", min: 0, max: 0.5, step: 0.1, start: 0.4, unit: " rad/s", digits: 1 }],
  draw: ({ w }) => {
    const side = (clean: boolean, title: string) => {
      const { way, q } = lineWithWish(w, clean);
      const s = view(title, 280).line(places(START), "faint", { w: 3 }).arm(places(q));
      s.line([HAND, [HAND[0] + 0.1, HAND[1]]], "mid", { w: 2, dash: true }).line(way, clean ? "good" : "bad", { w: 3 });
      return { panel: s.panel, off: Math.abs(way[way.length - 1][1] - HAND[1]) };
    };
    const [raw, clean] = [side(false, "just added"), side(true, "harm taken off")];
    return { panels: [raw.panel, clean.panel], reading: `After one second the hand is ${num(raw.off * 100, 0)} cm beside its line when the wish is just added, and ${num(clean.off * 100, 1)} cm with the harm taken off.` };
  },
};

// ---------- an elbow and a post (s57-t06) ----------
const POST: Pt = [0.32, 0.26];
export function clearWish(q: P3, push: number): P3 {
  const e = places(q)[2];
  const d: Pt = [e[0] - POST[0], e[1] - POST[1]];
  const gap = Math.hypot(...d);
  if (gap >= 0.25 || gap === 0) return [0, 0, 0];
  const J = rows(q, 2);
  const f = (push * (0.25 - gap)) / gap;
  return by((i) => J[0][i] * f * d[0] + J[1][i] * f * d[1]);
}
export const elbowGap = (way: P3[]) => Math.min(...way.map((q) => Math.hypot(places(q)[2][0] - POST[0], places(q)[2][1] - POST[1])));
const elbowAndPost: Figure = {
  id: "elbow-and-post",
  title: "The hand draws, the elbow gives way",
  task: "Turn up the push. Then move through the lap.",
  notice: "The hand's circle is the same for every push. Only the second elbow takes another way, and stays clear of the post.",
  knobs: [
    { id: "p", label: "Push", min: 0, max: 20, step: 2, start: 0, digits: 0 },
    { id: "k", label: "Where in the lap", min: 0, max: 100, step: 2, start: 70, unit: " %", digits: 0 },
  ],
  draw: ({ p, k }) => {
    const way = laps(1, (q) => clearWish(q, p));
    const gap = elbowGap(way);
    const s = view(undefined, 320).line(LOOP, "good", { w: 1.5, dash: true }).line(way.map((q) => places(q)[2]), gap > 0.06 ? "a" : "bad", { w: 2 });
    s.circle(POST, 0.04, gap > 0.06 ? "mid" : "bad", { w: 3, fill: true }).arm(places(way[Math.round((k / 100) * (way.length - 1))]));
    return { panels: [s.panel], reading: `On this lap the second elbow comes within ${num(gap * 100, 1)} cm of the middle of the post. 6 cm is needed.` };
  },
};

// ---------- costs (s57-t07) ----------
const DEAR: P3 = [0.6, -2, -2];
export const shares = (cost: number) => least(rows(DEAR), [0.04, 0.09], [cost, 1, 1]);
const dearJoint: Figure = {
  id: "dear-joint",
  title: "What a dear shoulder does",
  task: "Raise the cost of joint 1.",
  notice: "The hand gets the same speed each time. Joint 1 turns less and less, and joint 3 takes over.",
  knobs: [{ id: "c", label: "Cost of joint 1", min: 1, max: 30, step: 1, start: 1, digits: 0 }],
  draw: ({ c }) => {
    const [now, first] = [shares(c), shares(1)];
    const ch = chart({ x: [0, 4], y: [0, 0.4], xl: "joint", yl: "speed (rad/s)", xt: [1, 2, 3], yt: [0, 0.2, 0.4] });
    now.forEach((v, i) => {
      const box = (h: number, w: number): Pt[] => [[i + 1 - w, 0], [i + 1 - w, h], [i + 1 + w, h], [i + 1 + w, 0]];
      ch.line(box(Math.abs(first[i]), 0.34), "mid", { w: 1.2, dash: true }).area(box(Math.abs(v), 0.28), i === 0 ? "hi" : "a").line(box(Math.abs(v), 0.28), i === 0 ? "hi" : "a", { w: 2 });
    });
    return { panels: [ch.panel], reading: `Joint 1 turns at ${num(Math.abs(now[0]), 2)} rad/s, joint 2 at ${num(Math.abs(now[1]), 2)}, joint 3 at ${num(Math.abs(now[2]), 2)}. Dashed: all costs equal.` };
  },
};

// ---------- lap after lap (s57-t09) ----------
const WANDER = laps(20, none);
const HOMELY = laps(20, homeWish);
/** Degrees between joint 3 after n laps and at the start. */
export const drift = (n: number, home: boolean) => deg((home ? HOMELY : WANDER)[Math.round((n * LAP) / DT)][2] - START[2]);
const lapsAndPose: Figure = {
  id: "laps-and-pose",
  title: "The same circle, lap after lap",
  task: "Press Play and compare the elbows.",
  notice: "Both hands are back at the start of the circle after each lap. Without a home the elbows end up a little further away every time. With a home they stay.",
  knobs: [{ id: "n", label: "Laps", min: 0, max: 20, step: 1, start: 0, digits: 0 }],
  play: { knob: "n", seconds: 5 },
  draw: ({ n }) => {
    const side = (home: boolean, title: string) => view(title, 280).line(LOOP, "good", { w: 1.5, dash: true }).line(places(START), "faint", { w: 3 }).arm(places((home ? HOMELY : WANDER)[clamp(Math.round((n * LAP) / DT), 0, WANDER.length - 1)]));
    return { panels: [side(false, "without a home").panel, side(true, "with a home").panel], reading: `After ${num(n, 0)} ${n === 1 ? "lap" : "laps"}, joint 3 is ${num(Math.abs(drift(n, false)), 1)}° from its first angle without a home, and ${num(Math.abs(drift(n, true)), 1)}° with one.` };
  },
};

export const M15: Figure[] = [quietWalk, jobAndWish, elbowAndPost, dearJoint, lapsAndPose];
