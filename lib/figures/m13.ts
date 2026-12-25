// Module 13, seeing in depth.
import { along, chart, clamp, num, rad, range, scene, type Figure, type Pt, type Tone } from "./kit.ts";

const far = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

// ---------- distance taken for depth (s55-t02) ----------
/** How far below a flat table a point hangs when the beam's length is used as depth. All in metres. */
export const hangs = (beside: number, height: number) => Math.hypot(beside, height) - height;
/** Where that point is drawn: the pixel's direction, at the beam's length as depth. */
const wrongPlace = (x: number, h: number): Pt => [(x / h) * Math.hypot(x, h), h - Math.hypot(x, h)];

const bowlTable: Figure = {
  id: "bowl-table",
  title: "A flat table, read along the beam",
  task: "Move the beam from the middle to the edge.",
  notice: "The table is flat, but the beam to its edge is longer than the depth. Taken for depth, each reading lands too low, and the table becomes a bowl.",
  knobs: [
    { id: "x", label: "Beam lands beside the middle", min: 0, max: 60, step: 5, start: 40, unit: " cm", digits: 0 },
    { id: "h", label: "Camera height", min: 60, max: 120, step: 10, start: 100, unit: " cm", digits: 0 },
  ],
  draw: ({ x, h }) => {
    const [at, up] = [x / 100, h / 100];
    const s = scene(-0.95, 0.95, -0.35, 1.3, undefined, 320);
    s.line([[-0.6, 0], [0.6, 0]], "b", { w: 4 });
    s.line(range(-0.6, 0.6, 60).map((v) => wrongPlace(v, up)), "bad", { w: 2.5, dash: true });
    s.line([[0, up], [0, 0]], "good", { w: 2 }).line([[0, up], [at, 0]], "a", { w: 2.5 });
    s.dot([0, up], "hi", 7).text([0, up + 0.08], "camera").dot([at, 0], "a", 5).dot(wrongPlace(at, up), "bad", 5);
    return { panels: [s.panel], reading: `Depth ${num(up, 2)} m, beam ${num(Math.hypot(at, up), 2)} m. Taken for depth, this point hangs ${num(hangs(at, up) * 100, 1)} cm too low.` };
  },
};

// ---------- cells around zero (s55-t03) ----------
const MARKS = range(-4.95, 4.95, 99);
/** How many marks of a 10 cm ruler, one per millimetre, fall into each cell. */
export function inCells(size: number, round: (x: number) => number): Map<number, number> {
  const out = new Map<number, number>();
  // "+ 0" turns the -0 of Math.trunc into 0.
  for (const x of MARKS) out.set(round(x / size) + 0, (out.get(round(x / size) + 0) ?? 0) + 1);
  return out;
}

const cellSize: Figure = {
  id: "cell-size",
  title: "Which cell is a point in?",
  task: "Compare the two pictures, then change the size of the cells.",
  notice: "Each bar is a cell, and its height is the number of marks in it. Rounded down, all cells inside the ruler hold the same number. Cut off, everything from minus one to one ends up in cell 0.",
  knobs: [{ id: "s", label: "Size of a cell", min: 0.5, max: 2.5, step: 0.5, start: 1, unit: " cm", digits: 1 }],
  draw: ({ s }) => {
    const side = (title: string, round: (x: number) => number, tone: Tone) => {
      const cells = inCells(s, round);
      const c = chart({ x: [-5, 5], y: [0, 50], xl: "cm beside the middle", yl: `${title}: points per cell`, xt: [-5, 0, 5], yt: [0, 25, 50], w: 280 });
      for (const [n, count] of cells) {
        const own = MARKS.filter((x) => round(x / s) + 0 === n);
        const [a, b] = [own[0] - 0.05, own[own.length - 1] + 0.05];
        c.area([[a, 0], [a, count], [b, count], [b, 0]], n === 0 ? "hi" : tone).line([[a, 0], [a, count], [b, count], [b, 0]], n === 0 ? "hi" : tone, { w: 1.5 });
      }
      return { panel: c.panel, most: Math.max(...cells.values()) };
    };
    const [down, cut] = [side("floor", Math.floor, "a"), side("int", Math.trunc, "b")];
    return { panels: [down.panel, cut.panel], reading: `The fullest cell holds ${down.most} marks when rounded down, and ${cut.most} when cut off.` };
  },
};

// ---------- votes for a plane (s55-t04) ----------
/** A cut through the table and a box: x and height in cm. The box is the last third. */
const CUT: Pt[] = range(0, 50, 25).map((x, i) => [x, (x >= 34 ? 20 : 0) + 0.25 * Math.sin(7 * i)]);
/** For the line that starts at `base` and rises by `rise` cm over 50 cm: points within 5 mm, and the average squared distance (cm²). */
export function vote(base: number, rise: number) {
  const slope = rise / 50;
  const off = CUT.map(([x, y]) => Math.abs(y - base - slope * x) / Math.hypot(1, slope));
  return { close: off.filter((d) => d <= 0.5).length, squares: mean(off.map((d) => d * d)), all: CUT.length };
}

const mostPoints: Figure = {
  id: "most-points",
  title: "The table and a box, from the side",
  task: "First make the average squared distance as small as you can. Then look for the most points close to the line.",
  notice: "The smallest squared distance belongs to a tilted line that touches almost nothing. The most votes belong to the table, and the box can be as high as it likes.",
  knobs: [
    { id: "b", label: "Height on the left", min: -14, max: 8, step: 1, start: 2, unit: " cm", digits: 0 },
    { id: "r", label: "Rise to the right", min: 0, max: 40, step: 1, start: 10, unit: " cm", digits: 0 },
  ],
  draw: ({ b, r }) => {
    const v = vote(b, r);
    const slope = r / 50;
    const s = scene(-3, 53, -15, 32, undefined, 320);
    s.line([[0, b], [50, b + r]], v.close > v.all / 2 ? "good" : "a", { w: 2.5 });
    for (const p of CUT) s.dot(p, Math.abs(p[1] - b - slope * p[0]) / Math.hypot(1, slope) <= 0.5 ? "hi" : "b", 4);
    return { panels: [s.panel], reading: `Average squared distance ${num(v.squares, 0)} cm². ${v.close} of ${v.all} points are within 5 mm.` };
  },
};

// ---------- heaps (s55-t06) ----------
const patch = (x: number, y: number, nx: number, ny: number): Pt[] => range(0, nx - 1, nx - 1).flatMap((i) => range(0, ny - 1, ny - 1).map((j): Pt => [x + i, y + j]));
const LYING = [...patch(0, 0, 20, 4), ...patch(0, 8, 3, 3), ...patch(5, 8, 3, 3), ...patch(12, 8, 4, 3)];
/** Heaps of points joined by steps of at most `gap`. */
export function heaps(points: Pt[], gap: number): Pt[][] {
  let left = [...points];
  const out: Pt[][] = [];
  while (left.length) {
    const heap = [left.shift()!];
    for (const p of heap) {
      heap.push(...left.filter((q) => far(p, q) <= gap));
      left = left.filter((q) => far(p, q) > gap);
    }
    out.push(heap);
  }
  return out;
}
export const heapCount = (gap: number) => heaps(LYING, gap).length;

const gapAndHeaps: Figure = {
  id: "gap-and-heaps",
  title: "How many things lie there?",
  task: "Find the gaps that give four things.",
  notice: "Below 1 cm every point is alone. From 3 cm on, the small parts grow together. Everything in between works, so take a gap in the middle.",
  knobs: [{ id: "g", label: "Gap", min: 0.5, max: 6, step: 0.5, start: 0.5, unit: " cm", digits: 1 }],
  draw: ({ g }) => {
    const found = heaps(LYING, g);
    const s = scene(-1.5, 21, -1.5, 11.5, undefined, 320);
    const tones: Tone[] = ["a", "b", "c", "hi"];
    found.forEach((heap, i) => heap.forEach((p) => s.dot(p, tones[i % 4], 4)));
    return { panels: [s.panel], reading: found.length === 1 ? "One heap." : `${found.length} heaps. The largest has ${Math.max(...found.map((h) => h.length))} of ${LYING.length} points.` };
  },
};

// ---------- closest points, round after round (s55-t08) ----------
type Pose2 = { angle: number; at: Pt };
export const place = (pose: Pose2, p: Pt): Pt => {
  const [c, s] = [Math.cos(pose.angle), Math.sin(pose.angle)];
  return [c * p[0] - s * p[1] + pose.at[0], s * p[0] + c * p[1] + pose.at[1]];
};
const outline = (corners: Pt[], step: number): Pt[] =>
  corners.flatMap((a, i) => {
    const b = corners[(i + 1) % corners.length];
    const n = Math.round(far(a, b) / step);
    return Array.from({ length: n }, (_, k): Pt => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  });
const middle = (pts: Pt[]): Pt => [mean(pts.map((p) => p[0])), mean(pts.map((p) => p[1]))];
/** The rigid fit of cloud/fit.py. */
export function fit(drawing: Pt[], seen: Pt[]): Pose2 {
  const [m, s] = [middle(drawing), middle(seen)];
  let [on, across] = [0, 0];
  drawing.forEach((a, i) => {
    const [ax, ay, bx, by] = [a[0] - m[0], a[1] - m[1], seen[i][0] - s[0], seen[i][1] - s[1]];
    on += ax * bx + ay * by;
    across += ax * by - ay * bx;
  });
  const angle = Math.atan2(across, on);
  const turned = place({ angle, at: [0, 0] }, m);
  return { angle, at: [s[0] - turned[0], s[1] - turned[1]] };
}
const CORNERS: Pt[] = [[0, 0], [10, 0], [10, 2], [2, 2], [2, 6], [0, 6]];
const DRAWING = outline(CORNERS, 0.2);
const TRUE: Pose2 = { angle: rad(25), at: [0, 0] };
const SEEN = DRAWING.filter((_, i) => i % 5 === 0).map((p) => place(TRUE, p));
const partner = (laid: Pt[], s: Pt) => laid.reduce((best, p, i) => (far(p, s) < far(laid[best], s) ? i : best), 0);
/** The drawing after some rounds of ICP from a first guess `off` degrees beside the truth, and the gap left (cm). */
export function settled(rounds: number, off: number): { pose: Pose2; gap: number } {
  const angle = TRUE.angle + rad(off);
  const [m, turned] = [middle(SEEN), place({ angle, at: [0, 0] }, middle(DRAWING))];
  let pose: Pose2 = { angle, at: [m[0] - turned[0], m[1] - turned[1]] };
  const pairs = () => {
    const laid = DRAWING.map((p) => place(pose, p));
    return SEEN.map((s) => partner(laid, s));
  };
  for (let r = 0; r < rounds; r++) pose = fit(pairs().map((i) => DRAWING[i]), SEEN);
  return { pose, gap: mean(pairs().map((i, k) => far(place(pose, DRAWING[i]), SEEN[k]))) };
}
/** Degrees between the found and the true angle, from 0 to 180. */
export const turnedOff = (pose: Pose2) => Math.abs((((((pose.angle - TRUE.angle) * 180) / Math.PI + 180) % 360) + 360) % 360 - 180);

const settleRounds: Figure = {
  id: "settle-rounds",
  title: "The drawing walks onto the part",
  task: "Add rounds with a first guess 50° off. Then try a guess 180° off.",
  notice: "From a fair guess the drawing slides onto the part in a few rounds. From a poor one it comes to rest too, but in the wrong place, and more rounds don't free it.",
  knobs: [
    { id: "n", label: "Rounds", min: 0, max: 25, step: 1, start: 0, digits: 0 },
    { id: "o", label: "First guess is off by", min: 0, max: 180, step: 10, start: 50, unit: "°", digits: 0 },
  ],
  play: { knob: "n", seconds: 5 },
  draw: ({ n, o }) => {
    const { pose, gap } = settled(n, o);
    const s = scene(-7, 13, -5, 11, undefined, 320);
    for (const p of SEEN) s.dot(p, "b", 4);
    s.line(CORNERS.map((p) => place(pose, p)), gap < 0.15 ? "good" : "a", { w: 2.5, closed: true });
    const tip = middle(SEEN);
    s.arrow(tip, along(tip, pose.angle, 2.5), "hi", 2);
    return { panels: [s.panel], reading: `The gap left is ${num(clamp(gap, 0, 99) * 10, 1)} mm, and the drawing is ${num(turnedOff(pose), 0)}° off.` };
  },
};

export const M13: Figure[] = [bowlTable, cellSize, mostPoints, gapAndHeaps, settleRounds];
