// Module 12, learning from people.
import { chart, clamp, num, range, scene, type Figure, type Pt } from "./kit.ts";

/** One example: what was seen, and the step taken next. Lengths in metres, as in learn/. */
type Example = { seen: Pt; step: Pt };
const far = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

// ---------- a line through the examples (s54-t03) ----------
/** Rosa covers a fifth of what is left up to 4 cm before the box, and trembles a little. */
const DOTS: Pt[] = range(0.04, 0.4, 12).map((d, i) => [d, 0.2 * (d - 0.04) + 0.002 * Math.sin(5 * i)]);
/** The average error of the line step = a · seen + b over the dots, in metres. */
export const lineError = (a: number, b: number) => Math.sqrt(mean(DOTS.map(([d, s]) => (a * d + b - s) ** 2)));

const fitTheLine: Figure = {
  id: "fit-the-line",
  title: "A line through Rosa's steps",
  task: "Leave b at 0 first and find the best slope. Then use b as well.",
  notice: "Without b the line has to run through zero, so the hand only stops at the middle of the box. With b at −8 mm and a slope of 0.2 it stops where Rosa does, 4 cm before it.",
  knobs: [
    { id: "a", label: "Slope a", min: 0, max: 0.4, step: 0.01, start: 0.1, digits: 2 },
    { id: "b", label: "b", min: -20, max: 10, step: 1, start: 0, unit: " mm", digits: 0 },
  ],
  draw: ({ a, b }) => {
    const c = chart({ x: [0, 40], y: [-2, 10], xl: "seen: cm to the box", yl: "step (cm)", xt: [0, 10, 20, 30, 40], yt: [0, 5, 10] });
    c.fn((x) => a * x + b / 10, "a");
    for (const [d, s] of DOTS) c.dot([d * 100, s * 100], "b", 4);
    const stop = a > 0 ? -b / 10 / a : NaN;
    if (stop >= 0 && stop <= 40) c.dot([stop, 0], "good", 6, true);
    const rests = Number.isNaN(stop) ? "With a slope of 0 the hand never comes to rest at a certain place." : stop < 0 ? "It would only stop behind the middle of the box." : `The hand stops ${num(stop, 1)} cm before the middle of the box.`;
    return { panels: [c.panel], reading: `Average error ${num(lineError(a, b / 1000) * 1000, 1)} mm. ${rests}` };
  },
};

// ---------- Rosa's curve, and copies that drive (s54-t05, t06) ----------
const BOX: Pt = [0.5, 0];
/** Rosa's rule from learn/table.py. */
export function rosa(seen: Pt): Pt {
  if (seen[0] <= 1e-9) return [0, 0];
  const forward = Math.min(0.01, seen[0]);
  const curve = 0.12 * Math.sin((Math.PI * Math.min(0.5, seen[0] - forward)) / 0.5);
  return [forward, clamp(curve + seen[1], -0.015, 0.015)];
}
const look = (hand: Pt): Pt => [BOX[0] - hand[0], BOX[1] - hand[1]];
export function drive(policy: (seen: Pt) => Pt, start: Pt, steps = 50): Pt[] {
  const way = [start];
  for (let i = 0; i < steps; i++) {
    const p = way[way.length - 1];
    const s = policy(look(p));
    way.push([p[0] + s[0], p[1] + s[1]]);
  }
  return way;
}
const SHOWN = drive(rosa, [0, 0]);
/** The step of the most similar example, each number divided by its spread. */
export function nearest(examples: Example[], seen: Pt): Pt {
  const spread = [0, 1].map((i) => Math.max(...examples.map((e) => e.seen[i])) - Math.min(...examples.map((e) => e.seen[i])) || 1);
  let best = examples[0];
  let least = Infinity;
  for (const e of examples) {
    const d = Math.hypot((e.seen[0] - seen[0]) / spread[0], (e.seen[1] - seen[1]) / spread[1]);
    if (d < least) [best, least] = [e, d];
  }
  return best.step;
}
/** The copy's way from 3 cm beside the start, after some rounds of asking the teacher. */
export function practised(rounds: number, start: Pt = [0, 0.03]): Pt[] {
  let examples: Example[] = SHOWN.slice(0, -1).map((p, i) => ({ seen: look(p), step: [SHOWN[i + 1][0] - p[0], SHOWN[i + 1][1] - p[1]] }));
  for (let r = 0; r < rounds; r++) examples = [...examples, ...drive((s) => nearest(examples, s), start).map((p) => ({ seen: look(p), step: rosa(look(p)) }))];
  return drive((s) => nearest(examples, s), start);
}
/** How far a way is from Rosa's at most once ten moments have passed, in metres. */
export const strays = (way: Pt[]) => Math.max(...way.slice(10).map((p, i) => far(p, SHOWN[i + 10])));

const table = (title?: string) => {
  const s = scene(-0.04, 0.56, -0.07, 0.24, title, 300);
  return s.line(SHOWN, "b", { w: 2, dash: true }).dot(BOX, "good", 7, true).text([0.5, -0.045], "box");
};

const driftGrows: Figure = {
  id: "drift-grows",
  title: "One small error per step",
  task: "Set the error to 1 mm and press Play. Then try 3 mm.",
  notice: "Dashed is Rosa's way. No step looks wrong by itself. They all lean to the same side, so the gap grows with every step.",
  knobs: [
    { id: "n", label: "Steps", min: 0, max: 50, step: 1, start: 20, digits: 0 },
    { id: "e", label: "Error per step", min: 0, max: 3, step: 0.5, start: 1, unit: " mm", digits: 1 },
  ],
  play: { knob: "n", seconds: 5 },
  draw: ({ n, e }) => {
    const way = SHOWN.slice(0, n + 1).map((p, i): Pt => [p[0], p[1] + (e / 1000) * i]);
    const s = table().line(way, "a", { w: 3 });
    const hand = way[way.length - 1];
    s.line([SHOWN[n], hand], "bad", { w: 2 }).dot(hand, "hi", 6);
    return { panels: [s.panel], reading: `After ${num(n, 0)} steps the hand is ${num((e * n) / 10, 1)} cm beside Rosa's way.` };
  },
};

const askTheTeacher: Figure = {
  id: "ask-the-teacher",
  title: "The copy drives, Rosa answers",
  task: "Start with 0 rounds, then add one round after the other.",
  notice: "With no practice the copy runs beside Rosa's way, because nobody showed it how to come back. After one round it knows the first places out there. With each round it returns sooner.",
  knobs: [{ id: "r", label: "Rounds of practice", min: 0, max: 4, step: 1, start: 0, digits: 0 }],
  draw: ({ r }) => {
    const way = practised(r);
    const s = table().line(way, "a", { w: 3 }).dot(way[0], "hi", 6);
    return { panels: [s.panel], reading: `The start is 3 cm beside Rosa's. Once ten steps are over, the copy is still up to ${num(strays(way) * 100, 1)} cm off.` };
  },
};

// ---------- left or right of a post (s54-t07) ----------
const GOAL: Pt = [0.4, 0];
const POST: Pt = [0.2, 0];
const RADIUS = 0.03;
const PASS = [1, -1].flatMap((side) => {
  const hands = [...range(0, 40, 40).map((k): Pt => [0.01 * k, 0.1 * side * Math.sin((Math.PI * k) / 40)]), ...Array.from({ length: 6 }, (): Pt => GOAL)];
  return hands.slice(0, -1).map((p, i) => ({ hand: p, step: [hands[i + 1][0] - p[0], hands[i + 1][1] - p[1]] as Pt }));
});
/** The hand's way from a start beside the middle: the plain average of the k most similar steps, or only of those that agree. */
export function passPost(startY: number, commit: boolean, k = 4): Pt[] {
  const way: Pt[] = [[0, startY]];
  // Up to the box: with many neighbours the average no longer rests there.
  while (way.length < 90 && way[way.length - 1][0] < GOAL[0] - 1e-3) {
    const p = way[way.length - 1];
    let steps = PASS.map((e) => ({ step: e.step, d: Math.hypot((e.hand[0] - p[0]) / 0.4, (e.hand[1] - p[1]) / 0.2) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, k)
      .map((e) => e.step);
    const lead = steps[0];
    if (commit) steps = steps.filter((s) => s[0] * lead[0] + s[1] * lead[1] >= Math.SQRT1_2 * Math.hypot(...s) * Math.hypot(...lead) - 1e-15);
    way.push([p[0] + mean(steps.map((s) => s[0])), p[1] + mean(steps.map((s) => s[1]))]);
  }
  return way;
}
/** The smallest gap between the way and the post, in metres. Below 0 it goes through. */
export const gap = (way: Pt[]) => Math.min(...way.map((p) => far(p, POST))) - RADIUS;

const twoWays: Figure = {
  id: "two-ways",
  title: "Two teachers and a post",
  task: "Move the start to the left and to the right of the middle.",
  notice: "The dashed lines are the two ways that were shown. The average of the 20 most similar steps mixes both when the start is near the middle, and leads into the post. The copy that picks one way first always gets past.",
  knobs: [{ id: "y", label: "Start beside the middle", min: -1, max: 1, step: 0.25, start: 0.25, unit: " cm", digits: 2 }],
  draw: ({ y }) => {
    const side = (commit: boolean, title: string) => {
      const way = passPost(y / 100, commit, 20);
      const s = scene(-0.04, 0.46, -0.14, 0.14, title, 280);
      for (const w of [1, -1]) s.line(range(0, 40, 40).map((k): Pt => [0.01 * k, 0.1 * w * Math.sin((Math.PI * k) / 40)]), "faint", { w: 2, dash: true });
      const air = gap(way);
      s.circle(POST, RADIUS, air < 0 ? "bad" : "mid", { w: 3, fill: true });
      s.line(way, commit ? "a" : "b", { w: 3 }).dot(way[0], "hi", 6).dot(GOAL, "good", 7, true);
      return { panel: s.panel, air };
    };
    const [mix, one] = [side(false, "average of 20 steps"), side(true, "pick one way first")];
    const say = (air: number) => (air < 0 ? "hits the post" : `keeps ${num(air * 100, 1)} cm of air`);
    return { panels: [mix.panel, one.panel], reading: `The average ${say(mix.air)}. The one that picks a way ${say(one.air)}.` };
  },
};

// ---------- how sure is a score? (s54-t09) ----------
/** Wilson's range for a success rate p measured in n runs, 95 %. */
export function wilson(p: number, n: number): Pt {
  const z = 1.96;
  const grow = 1 + (z * z) / n;
  const middle = (p + (z * z) / (2 * n)) / grow;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / grow;
  return [middle - half, middle + half];
}

const howSure: Figure = {
  id: "how-sure",
  title: "What a score proves",
  task: "Set the score to 90 %. How many runs does it take until the low end is above 80 %?",
  notice: "The range closes quickly at first and slowly later. Half the width costs four times as many runs.",
  knobs: [
    { id: "n", label: "Runs", min: 10, max: 200, step: 10, start: 10, digits: 0 },
    { id: "p", label: "Score", min: 0, max: 100, step: 10, start: 90, unit: " %", digits: 0 },
  ],
  draw: ({ n, p }) => {
    const c = chart({ x: [10, 200], y: [0, 100], xl: "runs", yl: "true rate (%)", xt: [10, 50, 100, 150, 200], yt: [0, 50, 100] });
    const ns = range(10, 200, 95);
    const [low, high] = [0, 1].map((i) => ns.map((k): Pt => [k, clamp(100 * wilson(p / 100, k)[i], 0, 100)]));
    c.area([...low, ...high.reverse()], "a").line(low, "a").line(high, "a");
    c.line([[10, p], [200, p]], "mid", { w: 1.5, dash: true });
    const [a, b] = wilson(p / 100, n);
    c.line([[n, clamp(100 * a, 0, 100)], [n, clamp(100 * b, 0, 100)]], "hi", { w: 4 });
    return { panels: [c.panel], reading: `${num((n * p) / 100, 0)} of ${num(n, 0)} runs worked. The true rate is probably between ${num(100 * a, 0)} % and ${num(100 * b, 0)} %.` };
  },
};

export const M12: Figure[] = [fitTheLine, driftGrows, askTheTeacher, twoWays, howSure];
