// Module 4, inverse kinematics.
import { chart, clamp, deg, L1, L2, num, scene, twoLink, twoLinkIk, type Figure, type Pt } from "./kit.ts";

/** How many joint solutions the two-link arm has for a gripper point. */
export function countSolutions(p: Pt, tol = 1e-6): 0 | 1 | 2 {
  const r = Math.hypot(...p);
  if (r > L1 + L2 + tol || r < L1 - L2 - tol) return 0;
  return Math.abs(r - (L1 + L2)) <= tol || Math.abs(r - (L1 - L2)) <= tol ? 1 : 2;
}
const ringFig: Figure = {
  id: "reach-ring",
  title: "Two answers, one, or none",
  task: "Move the target to (0.9, 0), then to (0.05, 0), and count the arms.",
  notice: "Inside the ring the arm folds two ways. Exactly on an edge the two become one. Too far out, or too close in, there is nothing to find.",
  knobs: [
    { id: "x", label: "Target x", min: -1.1, max: 1.1, step: 0.05, start: 0.6, unit: " m", digits: 2 },
    { id: "y", label: "Target y", min: -1.1, max: 1.1, step: 0.05, start: 0.2, unit: " m", digits: 2 },
  ],
  draw: ({ x, y }) => {
    const p: Pt = [x, y];
    const n = countSolutions(p);
    const s = scene(-1.2, 1.2, -1.2, 1.2);
    s.circle([0, 0], L1 + L2, "mid").circle([0, 0], L1 - L2, "mid");
    if (n) {
      const [down, up] = [twoLinkIk(p), twoLinkIk(p, true)];
      if (up && n === 2) s.arm(twoLink(...up), "b");
      if (down) s.arm(twoLink(...down), "a");
    }
    s.dot(p, n ? "good" : "bad", 5);
    const r = Math.hypot(x, y);
    const why = n === 2 ? "elbow on either side" : n === 1 ? "on the edge of the ring" : r > L1 + L2 ? "too far away" : "too close to the shoulder";
    return { panels: [s.panel], reading: `Distance ${num(r)} m: ${n} solution${n === 1 ? "" : "s"}, ${why}` };
  },
};

const cosines: Figure = {
  id: "elbow-triangle",
  title: "The distance fixes the elbow",
  task: "Slide the distance from short to long. When is the elbow bent by 90°?",
  notice: "The two links never change length, so the distance r alone decides how far the elbow bends. The sign is still free: the triangle can fold up or down.",
  knobs: [{ id: "r", label: "Distance r", min: 0.1, max: 0.9, step: 0.01, start: 0.7, unit: " m", digits: 2 }],
  play: { knob: "r", seconds: 5 },
  draw: ({ r }) => {
    const q = twoLinkIk([r, 0]) ?? [0, 0];
    const u = twoLinkIk([r, 0], true) ?? [0, 0];
    const c2 = (r * r - L1 * L1 - L2 * L2) / (2 * L1 * L2);
    const s = scene(-0.25, 1, -0.5, 0.5);
    s.arm(twoLink(...u), "b", true);
    s.arm(twoLink(...q), "a");
    s.line([[0, 0], [r, 0]], "good", { w: 2, dash: true }).text([r / 2, 0.05], "r", "good");
    const e = twoLink(...q)[1];
    s.text([e[0], e[1] - 0.07], `q2 = ${num(deg(q[1]), 0)}°`, "a");
    const c = chart({ x: [0.1, 0.9], y: [0, 180], xl: "distance r (m)", yl: "elbow bend (°)", xt: [0.1, 0.5, 0.9], yt: [0, 90, 180] });
    c.fn((x) => deg(Math.acos(clamp((x * x - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1))), "a").cursor(r).dot([r, deg(q[1])], "a");
    return { panels: [s.panel, c.panel], reading: `cos q2 = (${num(r * r, 3)} − 0.25 − 0.16) / 0.4 = ${num(c2)}, so q2 = ±${num(deg(q[1]), 1)}°` };
  },
};

const TARGET: Pt = [0.6, 0.2];
/** Newton's joint guesses from (0.3, 1.2) towards TARGET, and the distance left after each. */
export function newton(steps: number): { q: Pt; err: number }[] {
  let q: Pt = [0.3, 1.2];
  const out: { q: Pt; err: number }[] = [];
  for (let k = 0; k <= steps; k++) {
    const [, el, t] = twoLink(...q);
    const e: Pt = [TARGET[0] - t[0], TARGET[1] - t[1]];
    out.push({ q, err: Math.hypot(...e) });
    const [a, b, c, d] = [-t[1], -(t[1] - el[1]), t[0], t[0] - el[0]];
    const det = a * d - b * c;
    q = [q[0] + (d * e[0] - b * e[1]) / det, q[1] + (-c * e[0] + a * e[1]) / det];
  }
  return out;
}
const NEWTON = newton(5);
const newtonFig: Figure = {
  id: "newton-steps",
  title: "Each step is much better than the last",
  task: "Step through the guesses one at a time and watch the error chart.",
  notice: "The first steps are rough. Close to the answer, each new error is about the square of the old one, so the drop on this chart gets steeper every time.",
  knobs: [{ id: "k", label: "Newton steps", min: 0, max: 5, step: 1, start: 0, digits: 0 }],
  play: { knob: "k", seconds: 5 },
  draw: ({ k }) => {
    const s = scene(-0.25, 0.95, -0.35, 0.75);
    NEWTON.slice(0, k).forEach((g) => s.arm(twoLink(...g.q), "mid", true));
    s.arm(twoLink(...NEWTON[k].q), "a").dot(TARGET, "good", 6);
    const c = chart({ x: [0, 5], y: [-8, 0], xl: "step", yl: "error (m), log scale", xt: [0, 1, 2, 3, 4, 5], yt: [-8, -6, -4, -2, 0], log: true });
    const pts = NEWTON.slice(0, k + 1).map((g, i): Pt => [i, Math.log10(g.err)]);
    c.line(pts, "a");
    pts.forEach((p) => c.dot(p, "a", 4));
    return { panels: [s.panel, c.panel], reading: `After ${k} step${k === 1 ? "" : "s"}: ${NEWTON[k].err.toExponential(0).replace("-", "−")} m from the box` };
  },
};

/** What damped least squares multiplies an error by, along a direction with singular value s. */
export const dlsGain = (s: number, lambda: number) => s / (s * s + lambda * lambda);
const dls: Figure = {
  id: "damping-gain",
  title: "Damping puts a ceiling on the step",
  task: "Make λ smaller. What do you gain on the right, and what do you risk on the left?",
  notice: "For healthy directions (large σ) both curves agree. For weak ones plain Newton shoots up without limit, and the damped step peaks at 1/(2λ) and comes back down to zero.",
  knobs: [{ id: "l", label: "Damping λ", min: 0.05, max: 0.5, step: 0.01, start: 0.1, digits: 2 }],
  draw: ({ l }) => {
    const c = chart({ x: [0, 1], y: [0, 12], xl: "singular value σ", yl: "joint step per unit of error", xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 4, 8, 12], w: 420, h: 240 });
    c.fn((s) => 1 / Math.max(s, 1e-6), "bad", { dash: true, w: 2 }).fn((s) => dlsGain(s, l), "a", { w: 3 });
    c.dot([l, 1 / (2 * l)], "a").text([l, Math.max(0.6, 1 / (2 * l) - 1.3)], `peak ${num(1 / (2 * l), 1)}`, "a", "start");
    c.text([0.98, 11], "plain Newton 1/σ", "bad", "end").text([0.98, 9.8], "damped", "a", "end");
    return { panels: [c.panel], reading: `At σ = 0.01: Newton 100, damped ${num(dlsGain(0.01, l))}. At σ = 1: Newton 1, damped ${num(dlsGain(1, l))}` };
  },
};

export const M4: Figure[] = [ringFig, cosines, newtonFig, dls];
