// Maths for robot arms (s38), the floor before Module 1.
import { along, chart, num, rad, range, scene, type Figure, type Pt } from "./kit.ts";

const twoShadows: Figure = {
  id: "two-shadows",
  title: "One stick, two shadows",
  task: "Press Play and watch the blue and the orange shadow. Stop at 0°, 45° and 90°.",
  notice: "cos is the shadow on the x axis and sin the shadow on the y axis. One is full when the other is gone, and at 45° they are equal.",
  knobs: [{ id: "q", label: "Angle of the stick", min: 0, max: 180, step: 1, start: 30, unit: "°", digits: 0 }],
  play: { knob: "q", seconds: 6 },
  draw: ({ q }) => {
    const a = rad(q);
    const [x, y] = along([0, 0], a, 1);
    const s = scene(-1.3, 1.3, -0.25, 1.25);
    s.line(range(0, Math.PI, 60).map((t): Pt => [Math.cos(t), Math.sin(t)]), "faint", { w: 1.2 });
    s.line([[-1.2, 0], [1.2, 0]], "mid", { w: 1 }).line([[0, -0.1], [0, 1.2]], "mid", { w: 1 });
    s.line([[x, 0], [x, y], [0, y]], "faint", { w: 1.2, dash: true });
    s.line([[0, 0], [x, 0]], "a", { w: 6 }).line([[0, 0], [0, y]], "b", { w: 6 });
    s.line([[0, 0], [x, y]], "hi", { w: 4 }).dot([x, y], "hi", 5);
    s.text([x / 2, -0.12], "cos", "a").text([x < 0 ? 0.12 : -0.12, y / 2], "sin", "b");
    return { panels: [s.panel], reading: `At ${num(q, 0)}°: cos = ${num(x)}, sin = ${num(y)}` };
  },
};

/** The dot product of (1.5, 0) and an arrow 1 long at angle q (degrees). */
export const dotAt = (q: number) => 1.5 * Math.cos(rad(q));

const dotAlong: Figure = {
  id: "dot-along",
  title: "How much of orange lies along blue",
  task: "Press Play, and find the angle where the dot product changes sign.",
  notice: "The thick part is how much of the orange arrow lies along the blue one. It is gone at 90°, and past that it points backwards, so the dot product is negative.",
  knobs: [{ id: "q", label: "Angle between the arrows", min: 0, max: 180, step: 1, start: 40, unit: "°", digits: 0 }],
  play: { knob: "q", seconds: 6 },
  draw: ({ q }) => {
    const tip = along([0, 0], rad(q), 1);
    const s = scene(-1.2, 1.7, -0.25, 1.2);
    s.line([[-1.15, 0], [1.65, 0]], "faint", { w: 1, dash: true });
    s.line([tip, [tip[0], 0]], "faint", { w: 1.2, dash: true });
    s.line([[0, 0], [tip[0], 0]], tip[0] < 0 ? "bad" : "good", { w: 9 });
    s.arrow([0, 0], [1.5, 0], "a", 2.5).arrow([0, 0], tip, "b", 3);
    s.text([1.4, -0.14], "a", "a").text(along([0, 0], rad(q), 1.12), "b", "b");
    return { panels: [s.panel], reading: `a is 1.5 long, b is 1 long. a · b = 1.5 × cos ${num(q, 0)}° = ${num(dotAt(q))}` };
  },
};

const movesASquare: Figure = {
  id: "matrix-moves-a-square",
  title: "Four numbers that move a whole square",
  task: "Make a quarter turn to the left: first column 0 and 1, second column −1 and 0.",
  notice: "The blue arrow always ends on the first column and the orange one on the second. The square follows them.",
  knobs: [
    { id: "a", label: "Row 1, column 1", min: -1.5, max: 1.5, step: 0.25, start: 1, digits: 2 },
    { id: "b", label: "Row 1, column 2", min: -1.5, max: 1.5, step: 0.25, start: 0.5, digits: 2 },
    { id: "c", label: "Row 2, column 1", min: -1.5, max: 1.5, step: 0.25, start: 0, digits: 2 },
    { id: "d", label: "Row 2, column 2", min: -1.5, max: 1.5, step: 0.25, start: 1, digits: 2 },
  ],
  draw: ({ a, b, c, d }) => {
    const s = scene(-3.2, 3.2, -3.2, 3.2);
    s.line([[-3.1, 0], [3.1, 0]], "faint", { w: 1 }).line([[0, -3.1], [0, 3.1]], "faint", { w: 1 });
    s.line([[0, 0], [1, 0], [1, 1], [0, 1]], "mid", { w: 1.2, dash: true, closed: true });
    s.line([[0, 0], [a, c], [a + b, c + d], [b, d]], "hi", { w: 1.6, closed: true, fill: true });
    s.arrow([0, 0], [a, c], "a", 3).arrow([0, 0], [b, d], "b", 3);
    return { panels: [s.panel], reading: `(1, 0) goes to (${num(a)}, ${num(c)}) and (0, 1) goes to (${num(b)}, ${num(d)})` };
  },
};

/** The slope of t² at t = 1, measured from 1 to 1 + gap. The real slope is 2. */
export const slopeOver = (gap: number) => ((1 + gap) ** 2 - 1) / gap;

const slopeZoom: Figure = {
  id: "slope-zoom",
  title: "A short piece of a curve is nearly straight",
  task: "Press Play to shrink the gap from 1 s to almost nothing.",
  notice: "The orange line through the two dots settles on the slope at t = 1, which is 2. That number is the derivative there.",
  knobs: [{ id: "k", label: "How far the gap has shrunk", min: 0, max: 98, step: 1, start: 0, unit: "%", digits: 0 }],
  play: { knob: "k", seconds: 6 },
  draw: ({ k }) => {
    const gap = 1 - k / 100;
    const m = slopeOver(gap);
    const c = chart({ x: [0, 2.2], y: [0, 5], xl: "time t (s)", yl: "position t² (rad)", xt: [0, 1, 2], yt: [0, 1, 4] });
    c.fn((t) => t * t, "a").fn((t) => 1 + m * (t - 1), "b", { w: 1.8 });
    c.dot([1, 1], "hi").dot([1 + gap, (1 + gap) ** 2], "b");
    return { panels: [c.panel], reading: `Gap ${num(gap)} s: slope = ${num(m)} rad/s` };
  },
};

export const MATHS: Figure[] = [twoShadows, dotAlong, movesASquare, slopeZoom];
