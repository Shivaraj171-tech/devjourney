// Module 5, trajectories.
import { along, chart, num, rad, range, scene, twoLink, twoLinkIk, type Figure, type Pt } from "./kit.ts";

/** Cubic from x0 to x1 in T seconds with end speeds v0 and v1. */
export function cubic(x0: number, x1: number, v0: number, v1: number, T: number) {
  const D = x1 - x0;
  const a2 = (3 * D - (2 * v0 + v1) * T) / T ** 2;
  const a3 = (-2 * D + (v0 + v1) * T) / T ** 3;
  return { x: (t: number) => x0 + v0 * t + a2 * t ** 2 + a3 * t ** 3, v: (t: number) => v0 + 2 * a2 * t + 3 * a3 * t ** 2, a: (t: number) => 2 * a2 + 6 * a3 * t };
}
const VIA = { x: [0, 1, 1.6], T: 1 };
export const viaLegs = (v: number) => [cubic(VIA.x[0], VIA.x[1], 0, v, VIA.T), cubic(VIA.x[1], VIA.x[2], v, 0, VIA.T)] as const;
const via: Figure = {
  id: "via-speed",
  title: "Two cubics that share one speed",
  task: "Try 0, then about 0.8, then 2.5. Which move looks like one motion?",
  notice: "Position and speed always join up, because both legs use the same speed there. At 0 the arm stops halfway for no reason. At 0.8, the average of the two legs, it flows. Too fast, and it overshoots and has to come back.",
  knobs: [{ id: "v", label: "Speed at the waypoint", min: 0, max: 3, step: 0.1, start: 0, unit: " rad/s", digits: 1 }],
  draw: ({ v }) => {
    const [one, two] = viaLegs(v);
    const pos = chart({ x: [0, 2], y: [0, 2], xl: "time (s)", yl: "angle (rad)", xt: [0, 1, 2], yt: [0, 1, 2] });
    pos.fn(one.x, "a", { to: 1 }).fn((t) => two.x(t - 1), "b", { from: 1 }).dot([1, 1], "hi");
    const spd = chart({ x: [0, 2], y: [-2, 3], xl: "time (s)", yl: "speed (rad/s)", xt: [0, 1, 2], yt: [-2, 0, 3] });
    spd.fn(one.v, "a", { to: 1 }).fn((t) => two.v(t - 1), "b", { from: 1 }).dot([1, v], "hi");
    return { panels: [pos.panel, spd.panel], reading: `Acceleration just before the waypoint ${num(one.a(1), 1)} rad/s², just after ${num(two.a(0), 1)} rad/s²` };
  },
};

const VMAX = 2;
const AMAX = 8;
/** The fastest speed-limited move over D: duration, ramp time and top speed. */
export function profile(D: number) {
  if (D < VMAX ** 2 / AMAX) {
    const ta = Math.sqrt(D / AMAX);
    return { T: 2 * ta, ta, peak: AMAX * ta };
  }
  const ta = VMAX / AMAX;
  return { T: D / VMAX + ta, ta, peak: VMAX };
}
const trapezoid: Figure = {
  id: "trapezoid-to-triangle",
  title: "Short moves never reach cruising speed",
  task: "Shorten the move until the flat top is gone. At what distance does that happen?",
  notice: "The slopes stay the same, because they are the acceleration limit. The coloured area is the distance. Below 0.5 rad there is no room for a flat top, and the peak drops too.",
  knobs: [{ id: "D", label: "Distance", min: 0.05, max: 1.6, step: 0.05, start: 1.4, unit: " rad", digits: 2 }],
  draw: ({ D }) => {
    const { T, ta, peak } = profile(D);
    const c = chart({ x: [0, 1.1], y: [0, 2.4], xl: "time (s)", yl: "joint speed (rad/s)", xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 1, 2], w: 420, h: 230 });
    const pts: Pt[] = [[0, 0], [ta, peak], [T - ta, peak], [T, 0]];
    c.area(pts, "a").line(pts, "a", { w: 3 }).line([[0, VMAX], [1.1, VMAX]], "bad", { dash: true, w: 1.5 }).text([1.09, 2.15], "speed limit", "bad", "end");
    return { panels: [c.panel], reading: `${D < 0.5 - 1e-9 ? "Triangle" : "Trapezoid"}: T = ${num(T, 3)} s, peak ${num(peak)} rad/s, cruising for ${num(Math.max(0, T - 2 * ta), 3)} s` };
  },
};

const A: Pt = [0.7, 0.1];
const B: Pt = [0.1, 0.7];
/** The gripper a share s of the way, blending the joints or blending the point. */
export function twoWays(s: number): { joint: [Pt, Pt, Pt]; task: [Pt, Pt, Pt]; off: number } {
  const [qa, qb] = [twoLinkIk(A), twoLinkIk(B)] as [Pt, Pt];
  const mix = (a: Pt, b: Pt): Pt => [a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1])];
  const joint = twoLink(...mix(qa, qb));
  const task = twoLink(...(twoLinkIk(mix(A, B)) as Pt));
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const off = Math.abs((joint[2][0] - A[0]) * (B[1] - A[1]) - (joint[2][1] - A[1]) * (B[0] - A[0])) / len;
  return { joint, task, off };
}
const straight: Figure = {
  id: "joint-vs-task",
  title: "Straight for the joints, or straight for the gripper",
  task: "Press Play. Both arms start and end in the same pose.",
  notice: "Blending the joint angles (blue) is simple and the gripper swings out on an arc. Blending the gripper's position (orange) keeps it on the line, and needs inverse kinematics at every step.",
  knobs: [{ id: "s", label: "Share of the move", min: 0, max: 1, step: 0.01, start: 0.5, digits: 2 }],
  play: { knob: "s", seconds: 4 },
  draw: ({ s: u }) => {
    const now = twoWays(u);
    const s = scene(-0.25, 1.05, -0.3, 0.95);
    s.line([A, B], "b", { w: 1.5, dash: true }).line(range(0, 1, 60).map((k) => twoWays(k).joint[2]), "a", { w: 1.5, dash: true });
    s.arm(now.joint, "a").arm(now.task, "b").dot(A, "hi", 3).text([A[0] + 0.05, A[1] - 0.05], "A", "hi").dot(B, "hi", 3).text([B[0] - 0.06, B[1] + 0.04], "B", "hi");
    return { panels: [s.panel], reading: `${num(100 * u, 0)}% of the way: blending joints is ${num(100 * now.off, 1)} cm off the line, blending the gripper 0.0 cm` };
  },
};

const FROM = 177.6;
const TO = -179.4;
/** The nearest version of `to` as seen from `from`, in degrees. */
export const nearest = (from: number, to: number) => {
  const d = (((to - from) % 360) + 360) % 360;
  return from + (d > 180 ? d - 360 : d);
};
const unwrap: Figure = {
  id: "nearest-angle",
  title: "The same pose, two ways to get there",
  task: "Press Play and compare the two dials.",
  notice: "The joint only had to move 3°. Drawing a straight line between the reported numbers sends it 357° the other way. Wrapping the difference first finds the short way.",
  knobs: [{ id: "s", label: "Share of the step", min: 0, max: 1, step: 0.01, start: 0.3, digits: 2 }],
  play: { knob: "s", seconds: 4 },
  draw: ({ s: u }) => {
    const raw = FROM + u * (TO - FROM);
    const good = FROM + u * (nearest(FROM, TO) - FROM);
    const dial = (a: number, end: number, tone: "bad" | "good", title: string) => {
      const s = scene(-1.35, 1.35, -1.2, 1.2, title);
      s.circle([0, 0], 1, "faint", { w: 1.5 }).text([1.17, 0], "0°").text([-1.2, 0.14], "180°");
      s.line(range(FROM, a, 90).map((d) => along([0, 0], rad(d), 0.8)), tone, { w: 4 });
      s.line([[0, 0], along([0, 0], rad(end), 1)], "mid", { w: 1.5, dash: true });
      s.arrow([0, 0], along([0, 0], rad(a), 1), tone, 4);
      return s.panel;
    };
    return { panels: [dial(raw, TO, "bad", "raw numbers"), dial(good, TO, "good", "nearest version")], reading: `Raw: ${num(raw, 1)}°, ${num(Math.abs(raw - FROM), 1)}° travelled. Nearest: ${num(good, 1)}°, ${num(good - FROM, 1)}° travelled` };
  },
};

export const M5: Figure[] = [via, trapezoid, straight, unwrap];
