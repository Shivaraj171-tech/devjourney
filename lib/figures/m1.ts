// Module 1, rigid-body motion.
import { add, along, chart, deg, flat, mul, num, rad, range, scene, turn, viewFrom, X, Y, Z, dot, type Figure, type P3, type Pt } from "./kit.ts";

/** The x arrow of a box after two quarter turns, `done` of them finished (0 to 2). */
export function twoTurns(first: P3, second: P3, done: number) {
  const q1 = (Math.PI / 2) * Math.min(1, done);
  const q2 = (Math.PI / 2) * Math.max(0, done - 1);
  return (v: P3) => turn(second, q2, turn(first, q1, v));
}

const BOX_EDGES: [P3, P3][] = (() => {
  const [a, b, c] = [0.5, 0.3, 0.12];
  const out: [P3, P3][] = [];
  for (const s of [-1, 1]) for (const t of [-1, 1]) out.push([[-a, s * b, t * c], [a, s * b, t * c]], [[s * a, -b, t * c], [s * a, b, t * c]], [[s * a, t * b, -c], [s * a, t * b, c]]);
  return out;
})();

const orderMatters: Figure = {
  id: "order-matters",
  title: "The same two turns, in two orders",
  task: "Press Play and follow the blue arrow on each box.",
  notice: "Both boxes get one quarter turn about z and one about x. Only the order differs, and the arrows end up at right angles to each other.",
  knobs: [{ id: "p", label: "Turns done", min: 0, max: 2, step: 0.02, start: 0, digits: 2 }],
  play: { knob: "p", seconds: 5 },
  draw: ({ p }) => {
    const names = ["x", "y", "z"];
    const where = (v: P3) => {
      const i = v.findIndex((c) => Math.abs(c) > 0.999);
      return i < 0 ? "on its way" : `along ${v[i] < 0 ? "−" : ""}${names[i]}`;
    };
    const side = (first: P3, second: P3, title: string) => {
      const go = twoTurns(first, second, p);
      const s = scene(-1.15, 1.15, -0.95, 1.2, title);
      for (const [i, axis] of [X, Y, Z].entries()) s.line([flat([0, 0, 0]), flat(axis)], "faint", { w: 1 }).text(flat(mul(1.12, axis)), names[i], "mid");
      for (const [a, b] of BOX_EDGES) s.line([flat(go(a)), flat(go(b))], "hi", { w: 1.6 });
      s.arrow([0, 0], flat(go([0.9, 0, 0])), "a", 4);
      return { panel: s.panel, x: go(X) };
    };
    const zx = side(Z, X, "z first, then x");
    const xz = side(X, Z, "x first, then z");
    return { panels: [zx.panel, xz.panel], reading: `Blue arrow: z then x, ${where(zx.x)}. x then z, ${where(xz.x)}.` };
  },
};

/** The three gimbal axes in the world for ZYX angles, and the yaw-roll angle between their lines. */
export function gimbal(yaw: number, pitch: number) {
  const pitchAxis = turn(Z, yaw, Y);
  const rollAxis = turn(Z, yaw, turn(Y, pitch, X));
  return { yawAxis: Z, pitchAxis, rollAxis, apart: Math.acos(Math.min(1, Math.abs(dot(Z, rollAxis)))) };
}

const gimbalLock: Figure = {
  id: "gimbal-lock",
  title: "Three rings, and the pose where two become one",
  task: "Set pitch to 90°. Then move yaw, and move roll, and compare what the plate does.",
  notice: "At 90° of pitch the roll axis (orange) lies on the yaw axis (blue). Both sliders now turn the plate about the same line, and nothing turns it about the missing one.",
  knobs: [
    { id: "yaw", label: "Yaw (outer ring)", min: -90, max: 90, step: 5, start: 30, unit: "°", digits: 0 },
    { id: "pitch", label: "Pitch (middle ring)", min: -90, max: 90, step: 5, start: 20, unit: "°", digits: 0 },
    { id: "roll", label: "Roll (the plate)", min: -90, max: 90, step: 5, start: 0, unit: "°", digits: 0 },
  ],
  draw: ({ yaw, pitch, roll }) => {
    const g = gimbal(rad(yaw), rad(pitch));
    const wing = turn(g.rollAxis, rad(roll), g.pitchAxis);
    const s = scene(-1.35, 1.35, -1.3, 1.35);
    const ring = (u: P3, v: P3, r: number) => range(0, 2 * Math.PI, 72).map((t) => flat(add(mul(r * Math.cos(t), u), mul(r * Math.sin(t), v))));
    s.line(ring(g.yawAxis, g.pitchAxis, 1), "a", { w: 2 });
    s.line(ring(g.pitchAxis, g.rollAxis, 0.82), "mid", { w: 2 });
    const corner = (a: number, b: number) => flat(add(mul(a, g.rollAxis), mul(b, wing)));
    s.line([corner(0.6, 0), corner(-0.45, 0.4), corner(-0.45, -0.4)], "hi", { w: 2, closed: true, fill: true });
    s.line([flat(mul(-1.2, g.yawAxis)), flat(mul(1.2, g.yawAxis))], "a", { w: 1.5, dash: true }).text(flat(mul(1.28, g.yawAxis)), "yaw axis", "a");
    s.line([flat(mul(-1.05, g.rollAxis)), flat(mul(1.05, g.rollAxis))], "b", { w: 2.5, dash: true }).text(flat(mul(-1.2, g.rollAxis)), "roll axis", "b");
    const apart = deg(g.apart);
    const lock = Math.abs(pitch) === 90;
    const tail = lock ? `Locked: only yaw ${pitch > 0 ? "−" : "+"} roll = ${num(pitch > 0 ? yaw - roll : yaw + roll, 0)}° matters.` : "All three sliders do different things.";
    return { panels: [s.panel], reading: `Yaw and roll axes are ${num(apart, 0)}° apart. ${tail}` };
  },
};

const U: P3 = mul(1 / Math.sqrt(3), [1, 1, 1]);
// Seen from the side: from the usual corner the axis would point almost straight at you.
const side = viewFrom(-30, 20);
const rodrigues: Figure = {
  id: "axis-turn",
  title: "One part stays, one part goes round",
  task: "Turn the x arrow about the axis (1, 1, 1) until it lies on y.",
  notice: "The part along the axis (violet) never moves. The part across it (orange) goes round a circle. A third of a turn sends x to y, and another third sends it to z.",
  knobs: [{ id: "q", label: "Turn θ", min: 0, max: 360, step: 5, start: 45, unit: "°", digits: 0 }],
  play: { knob: "q", seconds: 6 },
  draw: ({ q }) => {
    const par = mul(dot(U, X), U);
    const v = turn(U, rad(q), X);
    const s = scene(-0.95, 1.25, -0.8, 1.2);
    for (const [name, axis] of [["x", X], ["y", Y], ["z", Z]] as const) s.line([[0, 0], side(axis)], "faint", { w: 1 }).text(side(mul(1.13, axis)), name);
    s.line([side(mul(-0.3, U)), side(mul(1.3, U))], "mid", { w: 1.5, dash: true });
    s.line(range(0, 360, 72).map((t) => side(turn(U, rad(t), X))), "b", { w: 1.2 });
    s.arrow([0, 0], side(par), "c", 4).arrow(side(par), side(v), "b", 3).arrow([0, 0], side(v), "a", 4);
    return { panels: [s.panel], reading: `θ = ${num(q, 0)}°: the arrow points to (${v.map((c) => num(c)).join(", ")})` };
  },
};

/** How far round the arc a normalised straight-line blend is, for a turn of `total` radians. */
export const lerpAngle = (t: number, total: number) => Math.atan2(t * Math.sin(total), 1 - t + t * Math.cos(total));
const ARC = rad(140);
const slerp: Figure = {
  id: "slerp-vs-lerp",
  title: "Along the arc, or through the middle",
  task: "Press Play and watch which dot is ahead in each half.",
  notice: "The straight blend (orange) cuts through the circle. Pushed back out to the rim it starts slowly, rushes through the middle and slows down again. Slerp (blue) keeps one speed.",
  knobs: [{ id: "t", label: "Fraction t", min: 0, max: 1, step: 0.01, start: 0.25, digits: 2 }],
  play: { knob: "t", seconds: 4 },
  draw: ({ t }) => {
    const base = rad(20);
    const s = scene(-1.2, 1.2, -0.45, 1.2);
    s.line(range(-10, 190, 80).map((a) => along([0, 0], rad(a), 1)), "faint", { w: 1.5 });
    const [p0, p1] = [along([0, 0], base, 1), along([0, 0], base + ARC, 1)];
    s.line([p0, p1], "mid", { w: 1.2, dash: true });
    const chord: Pt = [p0[0] + t * (p1[0] - p0[0]), p0[1] + t * (p1[1] - p0[1])];
    const [a, b] = [t * ARC, lerpAngle(t, ARC)];
    s.line([[0, 0], along([0, 0], base + b, 1)], "b", { w: 1.5 }).dot(chord, "b", 4, true).dot(along([0, 0], base + b, 1), "b", 6);
    s.line([[0, 0], along([0, 0], base + a, 1)], "a", { w: 1.5 }).dot(along([0, 0], base + a, 1), "a", 6);
    s.dot(p0, "mid", 3).text(along([0, 0], base, 1.12), "q0").dot(p1, "mid", 3).text(along([0, 0], base + ARC, 1.12), "q1");
    s.text([0, -0.25], "slerp", "a", "end").text([0.06, -0.25], "straight blend", "b", "start");
    const c = chart({ x: [0, 1], y: [0, 140], xl: "fraction t", yl: "angle covered (°)", xt: [0, 0.5, 1], yt: [0, 70, 140] });
    c.fn((x) => deg(x * ARC), "a").fn((x) => deg(lerpAngle(x, ARC)), "b").dot([t, deg(a)], "a").dot([t, deg(b)], "b");
    return { panels: [s.panel, c.panel], reading: `t = ${num(t)}: slerp is at ${num(deg(a), 0)}°, the straight blend at ${num(deg(b), 0)}° with length ${num(Math.hypot(...chord))} before it is pushed out` };
  },
};

export const M1: Figure[] = [orderMatters, gimbalLock, rodrigues, slerp];
