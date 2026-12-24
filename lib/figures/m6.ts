// Module 6, dynamics. The arm: rods of 2.0 kg (0.5 m) and 1.5 kg (0.4 m), as in the lessons.
import { along, chart, G, L1, L2, num, rad, scene, twoLink, type Figure, type Pt } from "./kit.ts";

const M1KG = 2.0;
const M2KG = 1.5;
/** Holding torques of the upright two-link arm: shoulder, elbow. */
export function hold(q1: number, q2: number): [number, number] {
  const elbow = M2KG * G * (L2 / 2) * Math.cos(q1 + q2);
  return [M1KG * G * (L1 / 2) * Math.cos(q1) + M2KG * G * L1 * Math.cos(q1) + elbow, elbow];
}
const gravity: Figure = {
  id: "gravity-torque",
  title: "Weight times sideways distance",
  task: "Find a pose with a raised forearm where the shoulder carries almost nothing.",
  notice: "Only the sideways distance from the joint to each weight counts. The shoulder carries both links, so its torque can be small only when the two weights balance over it, or hang straight above or below.",
  knobs: [
    { id: "q1", label: "Shoulder q1", min: -90, max: 180, step: 5, start: 0, unit: "°", digits: 0 },
    { id: "q2", label: "Elbow q2", min: -150, max: 150, step: 5, start: 0, unit: "°", digits: 0 },
  ],
  draw: ({ q1, q2 }) => {
    const [o, e, t] = twoLink(rad(q1), rad(q2));
    const c1 = along(o, rad(q1), L1 / 2);
    const c2 = along(e, rad(q1 + q2), L2 / 2);
    const [sh, el] = hold(rad(q1), rad(q2));
    const s = scene(-1.05, 1.05, -1.15, 1.05);
    s.line([[0, -1.1], [0, 1]], "faint", { w: 1, dash: true });
    s.arm([o, e, t], "hi");
    ([["a", c1, M1KG], ["b", c2, M2KG]] as const).forEach(([tone, c, m], i) => {
      const y = -0.92 - 0.1 * i;
      s.dot(c, tone, 6).arrow(c, [c[0], c[1] - 0.13 * m], tone, 3).line([[0, y], [c[0], y]], tone, { w: 3 });
      s.line([c, [c[0], y]], tone, { w: 1, dash: true });
    });
    return { panels: [s.panel], reading: `Shoulder ${num(sh)} N m, elbow ${num(el)} N m. Weights ${num(100 * c1[0], 0)} cm and ${num(100 * c2[0], 0)} cm sideways of the shoulder` };
  },
};

/** Inertia about the shoulder with the elbow held at q2: upper arm's share, forearm's share, distance. */
export function inertia(q2: number) {
  const d2 = L1 ** 2 + (L2 / 2) ** 2 + 2 * L1 * (L2 / 2) * Math.cos(q2);
  return { upper: (M1KG * L1 ** 2) / 3, fore: (M2KG * L2 ** 2) / 12 + M2KG * d2, d: Math.sqrt(d2) };
}
const folded: Figure = {
  id: "folded-inertia",
  title: "Fold the arm and it gets easier to turn",
  task: "Press Play. Which of the two shares changes?",
  notice: "The upper arm's share never changes. The forearm's share falls with the square of the distance d, so folding the elbow makes the whole arm almost three times easier to turn.",
  knobs: [{ id: "q2", label: "Elbow q2", min: 0, max: 180, step: 2, start: 0, unit: "°", digits: 0 }],
  play: { knob: "q2", seconds: 5 },
  draw: ({ q2 }) => {
    const [o, e, t] = twoLink(0, rad(q2));
    const I = inertia(rad(q2));
    const c2 = along(e, rad(q2), L2 / 2);
    const s = scene(-0.15, 1.05, -0.25, 0.65);
    s.arm([o, e, t], "hi").line([o, c2], "b", { w: 2, dash: true }).dot(c2, "b", 6).text([c2[0] / 2, c2[1] / 2 + 0.06], "d", "b");
    const c = chart({ x: [0, 180], y: [0, 1], xl: "elbow q2 (°)", yl: "inertia about the shoulder (kg m²)", xt: [0, 90, 180], yt: [0, 0.5, 1] });
    c.fn((x) => inertia(rad(x)).upper + inertia(rad(x)).fore, "hi").fn((x) => inertia(rad(x)).fore, "b").fn(() => I.upper, "a");
    c.cursor(q2).dot([q2, I.upper + I.fore], "hi").text([8, 0.24], "upper arm", "a", "start").text([8, 0.62], "forearm", "b", "start").text([178, 0.44], "sum", "hi", "end");
    return { panels: [s.panel, c.panel], reading: `d = ${num(I.d, 3)} m. Upper arm ${num(I.upper, 3)} + forearm ${num(I.fore, 3)} = ${num(I.upper + I.fore, 3)} kg m²` };
  },
};

const NOW = 42;
const GRAV = 15;
const LIMIT = 20;
export const slowed = (k: number) => GRAV + (NOW - GRAV) / k ** 2;
const slowdown: Figure = {
  id: "slow-down",
  title: "Slower helps, down to the weight",
  task: "Find the smallest slowdown that brings the motor under its 20 N m limit.",
  notice: "Only the part above gravity shrinks. The dashed line scales everything and promises too much: it goes under the limit at 1.45, where the motor is really asked for almost 28 N m.",
  knobs: [{ id: "k", label: "Times slower", min: 1, max: 5, step: 0.05, start: 1.45, unit: "×", digits: 2 }],
  draw: ({ k }) => {
    const c = chart({ x: [1, 5], y: [0, 45], xl: "times slower", yl: "motor torque (N m)", xt: [1, 2, 3, 4, 5], yt: [0, 15, 30, 45], w: 420, h: 240 });
    c.line([[1, LIMIT], [5, LIMIT]], "bad", { w: 1.5 }).text([4.95, LIMIT + 2.5], "motor limit 20", "bad", "end");
    c.line([[1, GRAV], [5, GRAV]], "b", { w: 1.5 }).text([4.95, GRAV - 2.5], "gravity 15", "b", "end");
    c.fn(slowed, "a", { w: 3 }).fn((x) => NOW / x ** 2, "mid", { dash: true, w: 1.5 }).cursor(k).dot([k, slowed(k)], slowed(k) <= LIMIT ? "good" : "bad", 6);
    return { panels: [c.panel], reading: `${num(k)} times slower: ${num(slowed(k))} N m, ${slowed(k) <= LIMIT ? "within the limit" : "still over the limit"}. Scaling everything would claim ${num(NOW / k ** 2)}` };
  },
};

/** The lesson's swing (acceleration −q, energy 0.5) for 20 s: the path and the energy per step. */
export function swing(newSpeedFirst: boolean, dt: number, seconds = 20) {
  let [q, v] = [1, 0];
  const path: Pt[] = [[q, v]];
  const energy: Pt[] = [[0, 0.5]];
  const n = Math.round(seconds / dt);
  for (let i = 1; i <= n; i++) {
    const a = -q;
    if (newSpeedFirst) {
      v += dt * a;
      q += dt * v;
    } else [q, v] = [q + dt * v, v + dt * a];
    path.push([q, v]);
    energy.push([i * dt, (q * q + v * v) / 2]);
  }
  return { path, energy };
}
const euler: Figure = {
  id: "euler-energy",
  title: "A swing that makes its own energy",
  task: "Make the time step smaller. Does the orange spiral ever close?",
  notice: "The true swing goes round the same circle for ever. Explicit Euler (orange) steps a little outside it every time, for any dt. Using the new speed first (blue) keeps close to that circle.",
  knobs: [{ id: "dt", label: "Time step dt", min: 0.01, max: 0.15, step: 0.01, start: 0.1, unit: " s", digits: 2 }],
  draw: ({ dt }) => {
    const [bad, good] = [swing(false, dt), swing(true, dt)];
    const s = scene(-3, 3, -2.6, 2.6);
    s.line([[-2.9, 0], [2.9, 0]], "faint", { w: 1 }).line([[0, -2.5], [0, 2.5]], "faint", { w: 1 }).text([2.6, -0.25], "angle").text([0.15, 2.4], "speed", "mid", "start");
    s.line(bad.path.filter((p) => Math.abs(p[0]) < 3 && Math.abs(p[1]) < 2.6), "b", { w: 1.5 }).line(good.path, "a", { w: 2 });
    const c = chart({ x: [0, 20], y: [0, 4], xl: "time (s)", yl: "energy (should stay 0.5)", xt: [0, 10, 20], yt: [0, 0.5, 2, 4] });
    c.line(bad.energy, "b").line(good.energy, "a");
    const end = (e: Pt[]) => num(e[e.length - 1][1], 3);
    return { panels: [s.panel, c.panel], reading: `Energy after 20 s: explicit ${end(bad.energy)}, new speed first ${end(good.energy)}` };
  },
};

export const M6: Figure[] = [gravity, folded, slowdown, euler];
