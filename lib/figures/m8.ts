// Module 8, grasping.
import { along, chart, deg, num, rad, range, scene, type Figure, type Pt } from "./kit.ts";

const cone: Figure = {
  id: "friction-cone",
  title: "Lean too far and the finger slips",
  task: "Lean the push until it slips. Then change the friction and try again.",
  notice: "The finger holds as long as the force stays inside the cone. The edge of the cone is at atan(μ), whatever the size of the push.",
  knobs: [
    { id: "a", label: "Lean of the force", min: -60, max: 60, step: 1, start: 15, unit: "°", digits: 0 },
    { id: "mu", label: "Friction μ", min: 0.1, max: 1, step: 0.05, start: 0.6, digits: 2 },
  ],
  draw: ({ a, mu }) => {
    const half = Math.atan(mu);
    const holds = Math.abs(rad(a)) <= half;
    const s = scene(-1.2, 1.2, -1.2, 0.75);
    const down = -Math.PI / 2;
    s.line([[-1.1, 0], [1.1, 0], [1.1, -1.12], [-1.1, -1.12]], "mid", { w: 2, closed: true });
    s.line([[0, 0], along([0, 0], down - half, 1.05), along([0, 0], down + half, 1.05)], holds ? "good" : "bad", { w: 1.5, closed: true, fill: true });
    s.line([[0, 0], [0, -1.05]], "mid", { w: 1, dash: true });
    // The finger leans the way the force does.
    s.line([along([0, 0], down + rad(a), -0.68), [0, 0]], "hi", { w: 12 });
    s.arrow([0, 0], along([0, 0], down + rad(a), 0.95), "a", 4);
    const drag = 10 * Math.tan(Math.abs(rad(a)));
    return { panels: [s.panel], reading: `Pushing in with 10 N drags ${num(drag, 1)} N sideways; friction allows ${num(10 * mu, 1)} N (${num(deg(half), 1)}°). ${holds ? "It holds" : "It slips"}` };
  },
};

const SLOPE = 35;
/** How far each finger leans when the line between them is tilted by `tilt` degrees, and whether both hold. */
export function wedge(tilt: number, mu: number) {
  const limit = deg(Math.atan(mu));
  const [one, two] = [Math.abs(tilt), Math.abs(SLOPE - tilt)];
  return { one, two, limit, holds: Math.max(one, two) <= limit };
}
const antipodal: Figure = {
  id: "wedge-line",
  title: "Share the slope between two fingers",
  task: "With μ = 0.45, find the tilts that hold. Then find the lowest friction that still works.",
  notice: "The two leans always add up to 35°. Sharing them equally, 17.5° each, asks for the least friction. The middle of the window also leaves the most room for error on both sides.",
  knobs: [
    { id: "t", label: "Tilt of the line", min: 0, max: 35, step: 0.5, start: 0, unit: "°", digits: 1 },
    { id: "mu", label: "Friction μ", min: 0.1, max: 1, step: 0.01, start: 0.45, digits: 2 },
  ],
  draw: ({ t, mu }) => {
    const w = wedge(t, mu);
    // Left side upright at x = 0, right side leaning in by 35° from (1.25, 0).
    const lean = Math.tan(rad(SLOPE));
    const top = 1.15;
    const s = scene(-0.6, 1.6, -0.15, 1.5);
    s.line([[0, 0], [1.25, 0], [1.25 - top * lean, top], [0, top]], "mid", { w: 2, closed: true });
    // Both fingers stay on the wedge for every tilt: the line goes through a fixed middle point.
    const mid: Pt = [0.42, 0.5];
    const m = Math.tan(rad(t));
    const p1: Pt = [0, mid[1] - m * mid[0]];
    const x2 = (1.25 - lean * (mid[1] - m * mid[0])) / (1 + lean * m);
    const p2: Pt = [x2, mid[1] + m * (x2 - mid[0])];
    const half = Math.atan(mu);
    const fan = (p: Pt, n: number, ok: boolean) => s.line([p, along(p, n - half, 0.5), along(p, n + half, 0.5)], ok ? "good" : "bad", { w: 1.2, closed: true, fill: true });
    fan(p1, 0, w.one <= w.limit);
    fan(p2, Math.PI + rad(SLOPE), w.two <= w.limit);
    s.line([p1, p2], "a", { w: 2.5 }).line([along(p1, rad(t), -0.4), p1], "hi", { w: 9 }).line([p2, along(p2, rad(t), 0.4)], "hi", { w: 9 });
    return { panels: [s.panel], reading: `Finger 1 leans ${num(w.one, 1)}°, finger 2 leans ${num(w.two, 1)}°, friction allows ${num(w.limit, 1)}°. ${w.holds ? "It holds" : "It slips"}` };
  },
};

/** The widest gap between neighbouring directions, in degrees. Below 180° they push every way. */
export function widestGap(degs: number[]): { gap: number; from: number } {
  const a = degs.map((d) => ((d % 360) + 360) % 360).sort((x, y) => x - y);
  let best = { gap: 0, from: 0 };
  a.forEach((d, i) => {
    const gap = (i + 1 < a.length ? a[i + 1] : a[0] + 360) - d;
    if (gap > best.gap) best = { gap, from: d };
  });
  return best;
}
const TWO = [70, 200];
const closure: Figure = {
  id: "push-every-way",
  title: "Pushes can only add, never pull",
  task: "Turn the third push until every direction is covered.",
  notice: "Fingers push and never pull, so a mix of pushes only reaches the directions between them. If a gap of 180° or more is left, a straight line has all the pushes on one side, and nothing answers a knock from there. Twists are left out of this picture.",
  knobs: [{ id: "d", label: "Third push points to", min: 0, max: 360, step: 5, start: 130, unit: "°", digits: 0 }],
  draw: ({ d }) => {
    const all = [...TWO, d];
    const { gap, from } = widestGap(all);
    const ok = gap < 180 - 1e-9;
    const s = scene(-1.25, 1.25, -1.2, 1.2);
    const arc = (a: number, b: number): Pt[] => [[0, 0], ...range(a, b, 60).map((x) => along([0, 0], rad(x), 1))];
    if (ok) s.circle([0, 0], 1, "good", { fill: true, closed: true });
    else s.line(arc(from + gap, from + 360), "good", { w: 1, closed: true, fill: true }).line([along([0, 0], rad(from), 1.2), along([0, 0], rad(from), -1.2)], "bad", { w: 2, dash: true });
    TWO.forEach((x) => s.arrow([0, 0], along([0, 0], rad(x), 0.95), "hi", 4));
    s.arrow([0, 0], along([0, 0], rad(d), 0.95), "a", 4);
    return { panels: [s.panel], reading: `Widest gap ${num(gap, 0)}°: ${ok ? "every direction can be answered" : "some directions have no answer"}` };
  },
};

/** Convex hull (counter-clockwise) of points in the plane. */
export function hull(points: Pt[]): Pt[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (pts: Pt[]) => {
    const h: Pt[] = [];
    for (const q of pts) {
      while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], q) <= 1e-12) h.pop();
      h.push(q);
    }
    return h.slice(0, -1);
  };
  return [...half(p), ...half([...p].reverse())];
}
/** Distance from the origin to the nearest side of a hull, 0 if the origin isn't strictly inside. */
export function epsilon(h: Pt[]): number {
  const d = h.map((a, i) => {
    const b = h[(i + 1) % h.length];
    return (a[0] * b[1] - a[1] * b[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
  });
  return Math.max(0, Math.min(...d));
}
/** Edge forces of friction cones pushing along each direction, one newton of push each. */
export const coneEdges = (degs: number[], mu: number): Pt[] =>
  degs.flatMap((x) => [-1, 1].map((k): Pt => [Math.cos(rad(x)) - k * mu * Math.sin(rad(x)), Math.sin(rad(x)) + k * mu * Math.cos(rad(x))]));
const quality: Figure = {
  id: "grasp-hull",
  title: "The nearest side decides how good the grasp is",
  task: "Turn the third finger to make the circle as big as you can.",
  notice: "The shape is everything one newton of push can do. The circle inside it is the biggest knock that can be answered from every side. Spreading the fingers evenly makes it largest. Twists are left out of this picture.",
  knobs: [
    { id: "d", label: "Third finger pushes to", min: 180, max: 360, step: 5, start: 220, unit: "°", digits: 0 },
    { id: "mu", label: "Friction μ", min: 0, max: 0.8, step: 0.05, start: 0.3, digits: 2 },
  ],
  draw: ({ d, mu }) => {
    const fingers = [30, 150, d];
    const pts = coneEdges(fingers, mu);
    const h = hull(pts);
    const eps = epsilon(h);
    const s = scene(-1.4, 1.4, -1.4, 1.2);
    s.line(h, "mid", { w: 2, closed: true, fill: true });
    if (eps > 0) s.circle([0, 0], eps, "good", { w: 2, fill: true, closed: true });
    fingers.forEach((x, i) => s.arrow([0, 0], along([0, 0], rad(x), 1), i === 2 ? "a" : "hi", 3));
    pts.forEach((p) => s.dot(p, "mid", 3));
    s.dot([0, 0], "hi", 3);
    return { panels: [s.panel], reading: eps > 0 ? `ε = ${num(eps)}: any knock up to ${num(eps)} N per newton of push can be answered` : "ε = 0: the origin is not inside, some knocks have no answer" };
  },
};

const NEED = 13.9;
const LAG = 0.3;
export const gripForce = (t: number) => (t < 0 ? 0 : 1.5 * NEED * (1 - Math.exp(-t / LAG)));
/** Gripper height t seconds after the lift starts: 20 cm in 0.5 s, smoothly. */
export const liftHeight = (t: number) => {
  const s = Math.min(1, Math.max(0, t / 0.5));
  return 0.2 * (10 * s ** 3 - 15 * s ** 4 + 6 * s ** 5);
};
export const ENOUGH = LAG * Math.log(3);
const PAD = 0.03;
const race: Figure = {
  id: "lift-race",
  title: "The lift against the grip",
  task: "Press Play with no wait. Then add just enough wait to keep the box.",
  notice: "The fingers need 0.33 s to press hard enough. If the gripper has already risen by the height of its pads, there is no box left between them.",
  knobs: [
    { id: "w", label: "Wait before the lift", min: 0, max: 0.5, step: 0.05, start: 0, unit: " s", digits: 2 },
    { id: "t", label: "Time", min: 0, max: 1, step: 0.01, start: 0.2, unit: " s", digits: 2 },
  ],
  play: { knob: "t", seconds: 4 },
  draw: ({ w, t }) => {
    const h = liftHeight(t - w);
    const slid = liftHeight(ENOUGH - w);
    const held = slid < PAD;
    const boxUp = held && t > ENOUGH ? h - slid : 0;
    const s = scene(-0.2, 0.2, -0.02, 0.36);
    s.line([[-0.19, 0], [0.19, 0]], "mid", { w: 2 });
    s.line([[-0.05, boxUp], [0.05, boxUp], [0.05, boxUp + 0.08], [-0.05, boxUp + 0.08]], "b", { w: 2, closed: true, fill: true });
    // Pads start at the top 3 cm of the box.
    const y = 0.05 + h;
    for (const k of [-1, 1]) s.line([[k * 0.058, y], [k * 0.058, y + PAD]], "a", { w: 7 }).line([[k * 0.058, y + PAD], [k * 0.058, y + 0.07], [0, y + 0.07]], "hi", { w: 4 });
    const c = chart({ x: [0, 1], y: [0, 24], xl: "time (s)", yl: "grip force (N)", xt: [0, 0.5, 1], yt: [0, 10, 20] });
    c.line([[0, NEED], [1, NEED]], "good", { dash: true, w: 1.5 }).text([0.98, NEED - 2], "needed 13.9 N", "good", "end").fn(gripForce, "a").cursor(w).text([w + 0.02, 22.5], "lift starts", "mid", "start").dot([t, gripForce(t)], "a");
    return { panels: [s.panel, c.panel], reading: `${num(t)} s: ${num(gripForce(t), 1)} N, gripper up by ${num(100 * h, 1)} cm. By the time the grip is enough it has risen ${num(100 * slid, 1)} cm: ${held ? "box held" : "box lost"}` };
  },
};

export const M8: Figure[] = [cone, antipodal, closure, quality, race];
