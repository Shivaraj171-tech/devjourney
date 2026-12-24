// Module 2, forward kinematics.
import { add, along, clamp, flat, HOME, mul, num, rad, range, scene, slideOwn, triad, turnOwn, twoLink, type Figure, type Pose, type Pt } from "./kit.ts";

const q12: Figure["knobs"] = [
  { id: "q1", label: "Shoulder q1", min: -180, max: 180, step: 5, start: 30, unit: "°", digits: 0 },
  { id: "q2", label: "Elbow q2", min: -180, max: 180, step: 5, start: 60, unit: "°", digits: 0 },
];

const twoLinks: Figure = {
  id: "two-link-frames",
  title: "The forearm's frame has turned by both angles",
  task: "Set q1 to 90° and q2 to 90°. Where does the forearm point?",
  notice: "The elbow only knows its own angle q2. The frame it sits on has already turned by q1, so on the page the forearm points along q1 + q2.",
  knobs: q12,
  draw: ({ q1, q2 }) => {
    const [o, e, t] = twoLink(rad(q1), rad(q2));
    const s = scene(-1.18, 1.18, -1.18, 1.18);
    s.line([[-1.05, 0], [1.05, 0]], "faint", { w: 1 }).line([[0, -1.05], [0, 1.05]], "faint", { w: 1 });
    s.arm([o, e, t], "hi");
    const frame = (p: Pt, a: number) => s.arrow(p, along(p, a, 0.22), "a").arrow(p, along(p, a + Math.PI / 2, 0.22), "b");
    frame(o, 0);
    frame(e, rad(q1));
    frame(t, rad(q1 + q2));
    return { panels: [s.panel], reading: `Forearm at ${num(q1, 0)}° + ${num(q2, 0)}° = ${num(q1 + q2, 0)}°. Gripper at x = ${num(t[0])} m, y = ${num(t[1])} m` };
  },
};

export const DH = { theta: rad(60), d: 0.45, a: 0.7, alpha: rad(90) };
/** The frame after `m` of the four DH moves (0 to 4, fractions allowed). */
export function dhMoves(m: number): Pose {
  const part = (i: number) => clamp(m - i, 0, 1);
  let p = turnOwn(HOME, "z", part(0) * DH.theta);
  p = slideOwn(p, "z", part(1) * DH.d);
  p = slideOwn(p, "x", part(2) * DH.a);
  return turnOwn(p, "x", part(3) * DH.alpha);
}
const MOVES = ["turn θ about z", "slide d along z", "slide a along the new x", "twist α about the new x"];
const dh: Figure = {
  id: "dh-four-moves",
  title: "One row of a DH table, move by move",
  task: "Press Play, or step through with the slider. Which moves use z, and which use x?",
  notice: "Every row does the same four moves in the same order. The first two use the old z axis and the last two use the new x axis.",
  knobs: [{ id: "m", label: "Moves done", min: 0, max: 4, step: 0.05, start: 0, digits: 2 }],
  play: { knob: "m", seconds: 7 },
  draw: ({ m }) => {
    const s = scene(-0.95, 1.05, -0.75, 1.05);
    for (const [name, k] of [["x0", "x"], ["y0", "y"], ["z0", "z"]] as const) s.line([[0, 0], flat(mul(0.9, HOME[k]))], "faint", { w: 1.5 }).text(flat(mul(1, HOME[k])), name);
    const path = range(0, m, 80).map((k) => flat(dhMoves(k).o));
    s.line(path, "hi", { w: 4 });
    triad(s, dhMoves(m), 0.4);
    const i = Math.min(3, Math.floor(m));
    const o = dhMoves(m).o;
    const what = m >= 4 ? "All four moves done" : `Move ${i + 1} of 4: ${MOVES[i]}`;
    return { panels: [s.panel], reading: `${what}. Origin at (${o.map((c) => num(c)).join(", ")}) m` };
  },
};

const D6 = 0.35;
/** A spherical wrist on a fixed forearm: its centre, and the flange pose for joints 4, 5 and 6. */
export function wrist(q4: number, q5: number, q6: number): { centre: Pose; flange: Pose } {
  // z4 runs along the forearm, which leans out over y.
  const centre: Pose = slideOwn(turnOwn(HOME, "x", rad(-60)), "z", 0.8);
  const turned = turnOwn(turnOwn(turnOwn(centre, "z", q4), "y", q5), "z", q6);
  return { centre, flange: slideOwn(turned, "z", D6) };
}
const sphericalWrist: Figure = {
  id: "spherical-wrist",
  title: "Three joints turn, one point stays",
  task: "Move all three wrist joints and keep an eye on the ringed point.",
  notice: "The flange and its fingers swing about, and the wrist centre doesn't move at all. So joints 1 to 3 can place that point on their own, before you think about which way the hand faces.",
  knobs: [
    { id: "q4", label: "Joint 4", min: -180, max: 180, step: 5, start: 40, unit: "°", digits: 0 },
    { id: "q5", label: "Joint 5", min: -120, max: 120, step: 5, start: 50, unit: "°", digits: 0 },
    { id: "q6", label: "Joint 6", min: -180, max: 180, step: 5, start: 0, unit: "°", digits: 0 },
  ],
  draw: ({ q4, q5, q6 }) => {
    const { centre, flange } = wrist(rad(q4), rad(q5), rad(q6));
    const s = scene(-0.18, 1.32, -0.53, 0.95);
    const at = (x: number, z: number) => flat(add(flange.o, mul(x, flange.x), mul(z, flange.z)));
    s.line([flat([0, 0, 0]), flat(centre.o)], "mid", { w: 7 }).text(flat([0, 0.12, 0.2]), "forearm");
    s.line([flat(centre.o), flat(flange.o)], "hi", { w: 5 });
    s.line([at(-0.1, 0.18), at(-0.1, 0), at(0.1, 0), at(0.1, 0.18)], "hi", { w: 3 });
    s.arrow(flat(flange.o), flat(add(flange.o, mul(0.3, flange.z))), "c").text(flat(add(flange.o, mul(0.38, flange.z))), "z6", "c");
    s.dot(flat(centre.o), "a", 8, true).dot(flat(centre.o), "a", 3);
    const c = centre.o.map((x) => num(x)).join(", ");
    return { panels: [s.panel], reading: `Wrist centre (${c}) m, whatever you do. Flange (${flange.o.map((x) => num(x)).join(", ")}) m` };
  },
};

/** The screw axis of the figure: a turn about the upright line through this point. */
export const PIVOT: Pt = [0.5, 0.2];
/** Where a turn by q about PIVOT takes the origin: G(q) v. The wrong shortcut is q v. */
export const screwMove = (q: number): Pt => [PIVOT[0] - (Math.cos(q) * PIVOT[0] - Math.sin(q) * PIVOT[1]), PIVOT[1] - (Math.sin(q) * PIVOT[0] + Math.cos(q) * PIVOT[1])];
export const SCREW_V: Pt = [PIVOT[1], -PIVOT[0]];
const screw: Figure = {
  id: "screw-turn",
  title: "Round the axis, not straight off along v",
  task: "Start at a small θ and increase it. When do the two dots part?",
  notice: "The first bit of the motion does go along v, so v θ looks right for small turns. The real point keeps curving round the axis, and G(θ) is what does the curving.",
  knobs: [{ id: "q", label: "Turn θ", min: 0, max: 120, step: 2, start: 60, unit: "°", digits: 0 }],
  play: { knob: "q", seconds: 5 },
  draw: ({ q }) => {
    const s = scene(-0.35, 1.45, -1.2, 0.9);
    for (const x of range(-0.2, 1.3, 5)) for (const y of range(-0.7, 0.7, 5)) {
      const v: Pt = [-(y - PIVOT[1]), x - PIVOT[0]];
      s.line([[x, y], [x + 0.16 * v[0], y + 0.16 * v[1]]], "faint", { w: 1.5 }).dot([x, y], "faint", 1.5);
    }
    const th = rad(q);
    const [good, bad] = [screwMove(th), [th * SCREW_V[0], th * SCREW_V[1]] as Pt];
    s.dot(PIVOT, "hi", 4).text([PIVOT[0], PIVOT[1] + 0.12], "axis", "hi");
    s.line([[0, 0], bad], "bad", { dash: true }).dot(bad, "bad", 5);
    s.line(range(0, th, 60).map(screwMove), "a", { w: 3 }).line([PIVOT, good], "mid", { w: 1, dash: true }).dot(good, "a", 6);
    s.dot([0, 0], "mid", 3).text([-0.06, 0.08], "start");
    return { panels: [s.panel], reading: `G(θ) v = (${num(good[0])}, ${num(good[1])}) m. The shortcut v θ = (${num(bad[0])}, ${num(bad[1])}) m is ${num(100 * Math.hypot(good[0] - bad[0], good[1] - bad[1]), 0)} cm off` };
  },
};

export const M2: Figure[] = [twoLinks, dh, sphericalWrist, screw];
