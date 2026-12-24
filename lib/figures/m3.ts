// Module 3, velocity kinematics.
import { along, chart, L1, L2, num, rad, range, scene, twoLink, type Figure, type Pt } from "./kit.ts";

const Q0 = 1;
/** Slopes of sin at Q0 with step h: one-sided, two-sided. The true one is cos(Q0). */
export const slopes = (h: number) => ({ forward: (Math.sin(Q0 + h) - Math.sin(Q0)) / h, central: (Math.sin(Q0 + h) - Math.sin(Q0 - h)) / (2 * h), exact: Math.cos(Q0) });
const difference: Figure = {
  id: "central-difference",
  title: "One step ahead, or one step each way",
  task: "Halve the step h and see what happens to each error.",
  notice: "Halve h and the one-sided error halves, while the two-sided error drops to about a quarter. That is what error ~ h and error ~ h² mean.",
  knobs: [{ id: "h", label: "Step h", min: 0.05, max: 1, step: 0.05, start: 0.8, unit: " rad", digits: 2 }],
  draw: ({ h }) => {
    const { forward, central, exact } = slopes(h);
    const c = chart({ x: [-0.1, 2.2], y: [-0.2, 1.4], xl: "joint angle (rad)", yl: "gripper height of a 1 m link", xt: [0, 1, 2], yt: [0, 0.5, 1], h: 230 });
    c.fn(Math.sin, "hi", { w: 2 });
    const secant = (m: number, x: number, tone: "a" | "b") => c.fn((q) => Math.sin(x) + m * (q - x), tone, { w: 2 });
    secant(forward, Q0, "b");
    secant(central, Q0 - h, "a");
    c.dot([Q0, Math.sin(Q0)], "hi").dot([Q0 + h, Math.sin(Q0 + h)], "b").dot([Q0 - h, Math.sin(Q0 - h)], "a");
    c.text([0.05, 1.32], "one-sided", "b", "start").text([0.05, 1.18], "two-sided", "a", "start");
    return { panels: [c.panel], reading: `True speed ${num(exact, 4)}. One-sided error ${num(Math.abs(forward - exact), 4)}, two-sided error ${num(Math.abs(central - exact), 4)}` };
  },
};

const LINKS = [0.4, 0.3, 0.2];
/** Joint positions of a flat three-link arm, gripper last. */
export function threeLink(q: number[]): Pt[] {
  const pts: Pt[] = [[0, 0]];
  let a = 0;
  LINKS.forEach((l, i) => {
    a += q[i];
    pts.push(along(pts[i], a, l));
  });
  return pts;
}
const column: Figure = {
  id: "jacobian-column",
  title: "One joint turns, the gripper goes at right angles",
  task: "Pick each joint in turn, then bend the arm and look again.",
  notice: "The gripper always moves at right angles to the line from the turning joint, and faster the longer that line is. That arrow, for 1 rad/s, is the joint's column of the Jacobian.",
  knobs: [
    { id: "j", label: "Which joint turns", min: 1, max: 3, step: 1, start: 1, digits: 0 },
    { id: "q2", label: "Bend joint 2", min: -150, max: 150, step: 5, start: 40, unit: "°", digits: 0 },
    { id: "q3", label: "Bend joint 3", min: -150, max: 150, step: 5, start: 50, unit: "°", digits: 0 },
  ],
  draw: ({ j, q2, q3 }) => {
    const pts = threeLink([rad(20), rad(q2), rad(q3)]);
    const tip = pts[3];
    const from = pts[j - 1];
    const r: Pt = [tip[0] - from[0], tip[1] - from[1]];
    const v: Pt = [-r[1], r[0]];
    const s = scene(-0.75, 1.15, -0.55, 1.15);
    s.circle(from, Math.hypot(...r), "faint", { dash: true });
    s.arm(pts, "hi");
    s.line([from, tip], "b", { w: 1.5, dash: true }).dot(from, "b", 6);
    s.arrow(tip, [tip[0] + 0.6 * v[0], tip[1] + 0.6 * v[1]], "a", 4);
    return { panels: [s.panel], reading: `Joint ${j} at 1 rad/s: distance ${num(Math.hypot(...r))} m, gripper speed ${num(Math.hypot(...v))} m/s. Column (${num(v[0])}, ${num(v[1])})` };
  },
};

const REACH = 0.1;
/** Elbow speed needed to move the gripper straight outward at REACH m/s (infinite when straight). */
export function elbowSpeed(q2: number): number {
  const r = Math.hypot(L1 + L2 * Math.cos(q2), L2 * Math.sin(q2));
  return (r * REACH) / (L1 * L2 * Math.abs(Math.sin(q2)));
}
const near: Figure = {
  id: "near-singular",
  title: "The last few centimetres are the expensive ones",
  task: "Straighten the elbow slowly. Where does the needed speed leave the chart?",
  notice: "The gripper only has to go outward at 10 cm/s. With a bent elbow that is easy. As the arm straightens, the elbow has to spin faster and faster, long before it is exactly straight.",
  knobs: [{ id: "q2", label: "Elbow bend", min: 0, max: 120, step: 1, start: 60, unit: "°", digits: 0 }],
  draw: ({ q2 }) => {
    const q = rad(q2);
    const [o, e, t] = twoLink(-Math.atan2(L2 * Math.sin(q), L1 + L2 * Math.cos(q)) + rad(25), q);
    const s = scene(-0.15, 1.2, -0.35, 0.75);
    s.line(range(-20, 70, 40).map((a) => along([0, 0], rad(a), L1 + L2)), "faint", { w: 1.5, dash: true });
    s.arm([o, e, t], "hi").arrow(t, along(t, rad(25), 0.2), "a", 4);
    const c = chart({ x: [0, 120], y: [0, 8], xl: "elbow bend (°)", yl: "elbow speed needed (rad/s)", xt: [0, 30, 60, 90, 120], yt: [0, 2, 4, 6, 8] });
    c.fn((x) => elbowSpeed(rad(Math.max(x, 0.01))), "b").cursor(q2).dot([q2, elbowSpeed(q)], "a");
    return { panels: [s.panel, c.panel], reading: q2 === 0 ? "Straight: no elbow speed moves the gripper outward" : `Elbow bent ${num(q2, 0)}°: needs ${num(elbowSpeed(q), 2)} rad/s for 0.10 m/s outward` };
  },
};

/** Half-axes of the two-link arm's velocity ellipse, and the direction of the long one. */
export function ellipse(q1: number, q2: number) {
  const [, e, t] = twoLink(q1, q2);
  const [a, b, c, d] = [-t[1], -(t[1] - e[1]), t[0], t[0] - e[0]];
  const [xx, xy, yy] = [a * a + b * b, a * c + b * d, c * c + d * d];
  const mid = (xx + yy) / 2;
  const off = Math.hypot((xx - yy) / 2, xy);
  const long = Math.sqrt(mid + off);
  const w = Math.abs(a * d - b * c);
  return { long, short: w / long, w, angle: 0.5 * Math.atan2(2 * xy, xx - yy) };
}
const flatEllipse: Figure = {
  id: "velocity-ellipse",
  title: "The ellipse goes flat before the arm gets stuck",
  task: "Find the elbow angle where the ellipse is widest, then straighten the arm.",
  notice: "The ellipse shows how fast the gripper can go in each direction for the same total joint speed. Its area follows w, which is largest at 90°. At 0° and 180° it is flat: one direction is gone.",
  knobs: [{ id: "q2", label: "Elbow q2", min: 0, max: 180, step: 2, start: 50, unit: "°", digits: 0 }],
  play: { knob: "q2", seconds: 6 },
  draw: ({ q2 }) => {
    const q1 = rad(20);
    const pts = twoLink(q1, rad(q2));
    const E = ellipse(q1, rad(q2));
    const s = scene(-0.65, 1.35, -0.5, 1.1);
    const [ux, uy]: Pt = [Math.cos(E.angle), Math.sin(E.angle)];
    const k = 0.45;
    const at = (a: number, b: number): Pt => [pts[2][0] + k * (a * ux - b * uy), pts[2][1] + k * (a * uy + b * ux)];
    s.line(range(0, 2 * Math.PI, 72).map((t) => at(E.long * Math.cos(t), E.short * Math.sin(t))), "good", { closed: true, fill: true });
    s.arm(pts, "hi").arrow(pts[2], at(E.long, 0), "a").arrow(pts[2], at(0, E.short), "b");
    const c = chart({ x: [0, 180], y: [0, 0.25], xl: "elbow q2 (°)", yl: "w = l1 l2 |sin q2|", xt: [0, 90, 180], yt: [0, 0.1, 0.2] });
    c.fn((x) => L1 * L2 * Math.sin(rad(x)), "good").cursor(q2).dot([q2, E.w], "a");
    const kappa = E.short < 1e-6 ? "infinite" : num(E.long / E.short, 1);
    return { panels: [s.panel, c.panel], reading: `Longest ${num(E.long)}, shortest ${num(E.short)}, w = ${num(E.w, 3)}, κ = ${kappa}` };
  },
};

/** Joint torques of the two-link arm for a gripper force F: each is lever arm × force. */
export function torques(q1: number, q2: number, F: Pt): [number, number] {
  const [, e, t] = twoLink(q1, q2);
  return [t[0] * F[1] - t[1] * F[0], (t[0] - e[0]) * F[1] - (t[1] - e[1]) * F[0]];
}
const lever: Figure = {
  id: "lever-arms",
  title: "A joint feels a force by its lever arm",
  task: "Turn the force until the shoulder's torque is zero. Where does its line go?",
  notice: "Draw the line the force acts along. The torque at a joint is 10 N times the distance from the joint to that line. If the line runs through the joint, that joint feels nothing.",
  knobs: [
    { id: "f", label: "Direction of the 10 N push", min: 0, max: 360, step: 1, start: 90, unit: "°", digits: 0 },
    { id: "q2", label: "Elbow q2", min: -150, max: 150, step: 5, start: 70, unit: "°", digits: 0 },
  ],
  draw: ({ f, q2 }) => {
    const pts = twoLink(rad(15), rad(q2));
    const [, , t] = pts;
    const F: Pt = [10 * Math.cos(rad(f)), 10 * Math.sin(rad(f))];
    const tau = torques(rad(15), rad(q2), F);
    const s = scene(-0.6, 1.3, -0.6, 1.1);
    s.line([along(t, rad(f), -2.5), along(t, rad(f), 2.5)], "mid", { w: 1.2, dash: true });
    s.arm(pts, "hi");
    ([["a", pts[0]], ["b", pts[1]]] as const).forEach(([tone, p]) => {
      const d = (p[0] - t[0]) * Math.cos(rad(f)) + (p[1] - t[1]) * Math.sin(rad(f));
      s.line([p, along(t, rad(f), d)], tone, { w: 3 }).dot(p, tone, 6);
    });
    s.arrow(t, along(t, rad(f), 0.28), "c", 4);
    return { panels: [s.panel], reading: `Shoulder ${num(Math.abs(tau[0]) / 10)} m from the line: ${num(tau[0], 1)} N m. Elbow ${num(Math.abs(tau[1]) / 10)} m: ${num(tau[1], 1)} N m` };
  },
};

export const M3: Figure[] = [difference, column, near, flatEllipse, lever];
