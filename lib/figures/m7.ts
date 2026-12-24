// Module 7, control.
import { along, chart, clamp, num, rad, range, scene, type Figure, type Pt } from "./kit.ts";

/** One joint (J = 0.5, wn = 10 rad/s) making a step of 1 rad: angle against time, every 5 ms. */
export function step(zeta: number, seconds = 2): Pt[] {
  const [J, wn, dt] = [0.5, 10, 0.001];
  const [kp, kd] = [J * wn ** 2, 2 * zeta * wn * J];
  let [q, v] = [0, 0];
  const out: Pt[] = [[0, 0]];
  for (let i = 1; i <= Math.round(seconds / dt); i++) {
    v += (dt * (kp * (1 - q) - kd * v)) / J;
    q += dt * v;
    if (i % 5 === 0) out.push([i * dt, q]);
  }
  return out;
}
const damping: Figure = {
  id: "damping-ratio",
  title: "The same spring, more or less damper",
  task: "Compare ζ = 0.2, 1 and 2. Press Play to see each one move.",
  notice: "Below 1 the joint swings past the goal and back. At 1 it arrives as fast as it can without overshoot. Above that it crawls.",
  knobs: [
    { id: "z", label: "Damping ratio ζ", min: 0.1, max: 2, step: 0.1, start: 0.3, digits: 1 },
    { id: "t", label: "Time", min: 0, max: 2, step: 0.01, start: 0.3, unit: " s", digits: 2 },
  ],
  play: { knob: "t", seconds: 4 },
  draw: ({ z, t }) => {
    const pts = step(z);
    const q = pts[Math.min(pts.length - 1, Math.round(t / 0.005))][1];
    const s = scene(-0.45, 1.15, -0.25, 1.15);
    s.line([[0, 0], along([0, 0], 1, 1.05)], "good", { w: 1.5, dash: true }).text(along([0, 0], 1, 1.12), "goal", "good");
    s.line([[0, 0], along([0, 0], q, 0.9)], "hi", { w: 7 }).dot([0, 0], "mid", 6);
    const c = chart({ x: [0, 2], y: [0, 2], xl: "time (s)", yl: "angle (rad)", xt: [0, 1, 2], yt: [0, 1, 2] });
    c.line([[0, 1], [2, 1]], "good", { dash: true, w: 1.5 }).line(pts, "a").dot([t, q], "hi");
    const over = Math.max(...pts.map((p) => p[1])) - 1;
    return { panels: [s.panel, c.panel], reading: `ζ = ${num(z, 1)}: overshoot ${num(100 * Math.max(0, over), 0)}%, at ${num(t)} s the joint is at ${num(q)} rad` };
  },
};

const GOAL = 0.5;
const WEIGHT = 12;
/** Where a PD joint comes to rest under gravity: kp (goal − q) = 12 cos q. */
export function rest(kp: number): number {
  let q = GOAL;
  for (let i = 0; i < 200; i++) q = GOAL - (WEIGHT * Math.cos(q)) / kp;
  return q;
}
const sag: Figure = {
  id: "spring-vs-weight",
  title: "The arm stops where spring and weight agree",
  task: "Double kp from 40 to 80, then to 160. How does the gap to the goal change?",
  notice: "A stiffer spring makes the line steeper, so it crosses the weight closer to the goal. The line always hits zero exactly at the goal, so the crossing can never be there.",
  knobs: [{ id: "kp", label: "Spring kp", min: 20, max: 200, step: 5, start: 40, unit: " N m/rad", digits: 0 }],
  draw: ({ kp }) => {
    const q = rest(kp);
    const s = scene(-0.2, 1.15, -0.35, 0.75);
    s.line([[0, 0], along([0, 0], GOAL, 1.05)], "good", { w: 1.5, dash: true }).text(along([0, 0], GOAL + 0.08, 1.02), "goal", "good");
    const tip = along([0, 0], q, 0.95);
    s.line([[0, 0], tip], "hi", { w: 7 }).dot([0, 0], "mid", 6).arrow(along([0, 0], q, 0.5), [0.5 * Math.cos(q), 0.5 * Math.sin(q) - 0.25], "b", 3);
    const c = chart({ x: [-0.3, 0.6], y: [0, 20], xl: "angle q (rad)", yl: "torque (N m)", xt: [-0.3, 0, 0.3, 0.6], yt: [0, 10, 20] });
    c.fn((x) => kp * (GOAL - x), "a").fn((x) => WEIGHT * Math.cos(x), "b").dot([q, WEIGHT * Math.cos(q)], "hi", 5).dot([GOAL, 0], "good", 5);
    c.text([-0.28, 13.4], "weight", "b", "start").text([0.58, 18.5], "spring", "a", "end");
    return { panels: [s.panel, c.panel], reading: `Rests at ${num(q, 3)} rad, ${num(GOAL - q, 3)} below the goal. Spring and weight both ${num(WEIGHT * Math.cos(q))} N m` };
  },
};

/** The lesson's lift with a motor limit: angle against time, always adding or waiting at the limit. */
export function lift(limit: number, wait: boolean, seconds = 6): Pt[] {
  let [q, v, total] = [0, 0, 0];
  const out: Pt[] = [[0, 0]];
  for (let i = 1; i <= seconds * 1000; i++) {
    const e = 2 - q;
    const wanted = 40 * e - 12 * v + 50 * total;
    const given = clamp(wanted, -limit, limit);
    if (!(wait && wanted !== given && e * wanted > 0)) total += e * 0.001;
    v += (0.001 * (given - 8)) / 0.9;
    q += 0.001 * v;
    if (i % 20 === 0) out.push([i / 1000, q]);
  }
  return out;
}
const windup: Figure = {
  id: "windup",
  title: "A sum that keeps growing at the limit",
  task: "Give the arm a weaker motor and compare how far each line goes past the goal.",
  notice: "While the motor is at its limit, the plain sum (orange) keeps piling up, and the arm has to overshoot to work it off again. The one that waits (blue) keeps the overshoot small.",
  knobs: [{ id: "m", label: "Motor limit", min: 14, max: 60, step: 1, start: 20, unit: " N m", digits: 0 }],
  draw: ({ m }) => {
    const [bad, good] = [lift(m, false), lift(m, true)];
    const c = chart({ x: [0, 6], y: [0, 3.2], xl: "time (s)", yl: "angle (rad)", xt: [0, 2, 4, 6], yt: [0, 1, 2, 3], w: 420, h: 240 });
    c.line([[0, 2], [6, 2]], "good", { dash: true, w: 1.5 }).line(bad, "b").line(good, "a").text([5.9, 0.6], "always adds", "b", "end").text([5.9, 0.3], "waits at the limit", "a", "end");
    const past = (p: Pt[]) => num(Math.max(...p.map((x) => x[1])) - 2);
    return { panels: [c.panel], reading: `Motor limit ${num(m, 0)} N m. Past the goal: always adds ${past(bad)} rad, waits ${past(good)} rad` };
  },
};

const ALONG = 1500;
const INTO = 200;
/** Spring force for 1 cm of error into a lid falling away by `slope`: with the table's axes, and the lid's. */
export function lidForces(slope: number) {
  const a = -slope;
  const t: Pt = [Math.cos(a), Math.sin(a)];
  const n: Pt = [-Math.sin(a), Math.cos(a)];
  const error: Pt = [-0.01 * n[0], -0.01 * n[1]];
  const table: Pt = [ALONG * error[0], INTO * error[1]];
  const lid: Pt = [INTO * error[0], INTO * error[1]];
  const parts = (F: Pt) => ({ into: -(F[0] * n[0] + F[1] * n[1]), side: F[0] * t[0] + F[1] * t[1] });
  return { t, n, table, lid, tableParts: parts(table), lidParts: parts(lid) };
}
const surface: Figure = {
  id: "surface-stiffness",
  title: "Set the springs in the lid's own directions",
  task: "Tilt the lid and watch the orange push turn away from it.",
  notice: "On a level lid the two agree. On a slope, springs set along the table's axes turn a push into the lid into a shove along it. Springs set along the lid's axes keep pushing straight in.",
  knobs: [{ id: "a", label: "Slope of the lid", min: 0, max: 45, step: 5, start: 30, unit: "°", digits: 0 }],
  draw: ({ a }) => {
    const f = lidForces(rad(a));
    const s = scene(-1.2, 1.2, -1.15, 0.8);
    const k = 0.11;
    s.line([[-1.05 * f.t[0], -1.05 * f.t[1]], [1.05 * f.t[0], 1.05 * f.t[1]]], "hi", { w: 5 });
    s.line([[0, 0], [0.6 * f.n[0], 0.6 * f.n[1]]], "mid", { w: 1, dash: true }).line([[-0.15, 0.55], [0, 0], [0.15, 0.55]].map(([x, y]): Pt => [x * f.t[0] + y * f.n[0], x * f.t[1] + y * f.n[1]]), "mid", { w: 2 });
    s.arrow([0, 0], [k * f.table[0], k * f.table[1]], "b", 4).arrow([0, 0], [k * f.lid[0], k * f.lid[1]], "a", 4);
    s.text([-1.15, -0.9], "table axes", "b", "start").text([-1.15, -1.05], "lid axes", "a", "start");
    const line = (p: { into: number; side: number }) => `${num(p.into)} N in, ${num(p.side)} N along`;
    return { panels: [s.panel], reading: `1 cm of error. Table axes: ${line(f.tableParts)}. Lid axes: ${line(f.lidParts)}` };
  },
};

const share: Figure = {
  id: "damper-share",
  title: "How much speed one tick takes away",
  task: "Go from 0.2 to 1, to 1.5, and then past 2.",
  notice: "Each tick multiplies the speed by 1 minus the share. Up to 1 it dies down smoothly. Beyond 1 it flips direction every tick, and beyond 2 it grows. A lighter joint or a slower loop makes the share bigger.",
  knobs: [{ id: "s", label: "Share kd dt / J", min: 0.1, max: 2.2, step: 0.1, start: 0.2, digits: 1 }],
  draw: ({ s: k }) => {
    const pts = range(0, 16, 16).map((n): Pt => [n, (1 - k) ** n]);
    const c = chart({ x: [0, 16], y: [-3, 3], xl: "tick", yl: "joint speed", xt: [0, 4, 8, 12, 16], yt: [-3, -1, 0, 1, 3], w: 420, h: 240 });
    const tone = k > 2 ? "bad" : k > 1 ? "b" : "a";
    c.line(pts, tone, { w: 2 });
    pts.forEach((p) => c.dot(p, tone, 3.5));
    const verdict = Math.abs(k - 1) < 1e-9 ? "stops dead in one tick" : Math.abs(k - 2) < 1e-9 ? "flips for ever at the same size" : k < 1 ? "slows down smoothly" : k < 2 ? "flips every tick and dies down" : "flips every tick and grows";
    return { panels: [c.panel], reading: `Speed after one tick: ${num(1 - k, 1)} of what it was. It ${verdict}` };
  },
};

export const M7: Figure[] = [damping, sag, windup, surface, share];
