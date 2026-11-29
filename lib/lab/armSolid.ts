// A solid, industrial-cobot look for a six-joint `viz.arm3d` (the UR lessons' arm), built from
// the learner's own joint frames: the 3D Lab viewer (components/Frames3DView.tsx) draws these
// cylinders instead of the stick figure. Pure functions, no DOM, so node can unit-test them.
//
// What it is: a stylised Universal Robots e-Series silhouette (UR5e / UR7e): a round base, a
// column up to the shoulder, a sideways shoulder housing, an offset upper arm, the elbow, the
// forearm and three compact wrist housings ending in the tool flange. Every joint housing sits
// on a DH frame origin and turns about that frame's z axis (standard DH: joint i turns about
// z_{i-1}), so a wrong DH table gives a visibly wrong robot.
//
// Where the numbers come from:
//  - Link lengths: none here. They are whatever the learner's transforms say.
//  - UR7e = UR5e kinematics: Universal Robots' own ROS 2 description package
//    (UniversalRobots/Universal_Robots_ROS2_Description, branch rolling at commit 0eb1a861) ships
//    config/ur7e/*.yaml byte-identical to config/ur5e/*.yaml (default_kinematics, physical_parameters,
//    joint_limits, visual_parameters): d1 0.1625, a2 -0.425, a3 -0.3922, d4 0.1333, d5 0.0997,
//    d6 0.0996 m. Checked 2026-11-29. (UR's current UR7e datasheet, updated November 2026, quotes a
//    920 mm reach where its April 2025 sheet said 850 mm; no newer DH table is published, so the
//    lessons keep the ROS 2 numbers.)
//  - Base radius: the UR7e datasheet's footprint, Ø151 mm.
//  - Housing and tube radii and the upper arm's sideways offset: our own, chosen by eye for the
//    proportions. Not vendor meshes, not to scale part by part.
// Sizes scale with the arm, so a scaled-down or wrong arm still gets a sensible body.
import type { Mat34, Vec3 } from "./viz.ts";

type V = Vec3;
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: V): number => Math.hypot(a[0], a[1], a[2]);
const origin = (m: Mat34): V => [m[3], m[7], m[11]];
const zAxis = (m: Mat34): V => [m[2], m[6], m[10]];

/** How an end face of a cylinder is painted: the body's metal, the joint cap accent, or the tool flange. */
export type CapStyle = "body" | "cap" | "flange";
/** One solid part: a cylinder from `a` to `b` with radius `r`. */
export type Cylinder = { a: V; b: V; r: number; part: "base" | "housing" | "tube"; capA: CapStyle; capB: CapStyle; joint?: number };

/** The UR e-Series path length base -> flange (d1 + |a2| + |a3| + d4 + d5 + d6), metres: the scale reference. */
const UR_PATH = 0.1625 + 0.425 + 0.3922 + 0.1333 + 0.0997 + 0.0996;
const BASE_R = 0.151 / 2; // datasheet footprint Ø151 mm
const BASE_H = 0.03;
/** Joint housing radii, joint 1 to 6 (our own). */
const JOINT_R = [0.062, 0.062, 0.053, 0.045, 0.045, 0.045];
/** The upper arm's sideways offset from the base column, in joint 2 radii (our own). */
const SHOULDER_OFFSET = 2.0;
/** How far a housing reaches past the last thing attached to it, in its own radii. */
const OVERHANG = 0.85;

/** Six joints: the base plus six frames, as arm3d draws a 6-DOF arm. */
export const SOLID_JOINTS = 6;

/** Does this scene (one animation frame of an arm3d item) get the solid robot look? */
export function isSixAxisScene(scene: (Mat34 | null)[]): boolean {
  return scene.length === SOLID_JOINTS + 1;
}

/**
 * The solid parts for one pose of a six-joint arm: `scene` is the base frame followed by the
 * six DH frames, all world poses. Null when a transform is missing or degenerate (then the
 * viewer falls back to the stick figure for that frame).
 */
export function armSolids(scene: (Mat34 | null)[]): Cylinder[] | null {
  if (!isSixAxisScene(scene) || scene.some((m) => !m)) return null;
  const P = scene.map((m) => origin(m as Mat34));
  const Z: V[] = [];
  for (const m of scene) {
    const z = zAxis(m as Mat34);
    const n = len(z);
    if (!(n > 1e-9) || !Number.isFinite(n)) return null;
    Z.push(mul(z, 1 / n));
  }
  let path = 0;
  for (let i = 1; i < P.length; i++) path += len(sub(P[i], P[i - 1]));
  if (!(path > 1e-6) || !Number.isFinite(path)) return null;
  const k = path / UR_PATH;
  const jr = JOINT_R.map((r) => r * k);

  // Each link i (1..6) runs from joint i (at P[i-1], turning about Z[i-1]) to P[i].
  type Link = { kind: "axial" | "lateral" | "general"; ax: number; shift: V };
  const links: Link[] = [];
  for (let i = 1; i <= SOLID_JOINTS; i++) {
    const v = sub(P[i], P[i - 1]);
    const A = Z[i - 1];
    const ax = dot(v, A);
    const lat = len(sub(v, mul(A, ax)));
    const vl = len(v);
    const kind = lat <= 1e-9 + 0.02 * vl ? "axial" : Math.abs(ax) <= 0.02 * vl ? "lateral" : "general";
    links.push({ kind, ax, shift: [0, 0, 0] });
  }
  // A run of sideways links between parallel joints (the UR's shoulder -> elbow -> wrist 1) gets the
  // first link pushed out along the joint axis, towards the side the wrist ends up on: the cobot's
  // stepped silhouette. Shifting along a joint's own axis never changes where the frames are.
  for (let i = 0; i < links.length; ) {
    const parallel = (j: number) => links[j]?.kind === "lateral" && Math.abs(dot(Z[j], Z[j + 1])) > 0.99;
    if (!parallel(i)) {
      i++;
      continue;
    }
    let end = i;
    while (parallel(end + 1)) end++;
    if (end > i) {
      const runAxis = Z[i];
      const next = links[end + 1];
      const side = next && next.kind === "axial" && Math.abs(dot(Z[end + 1], runAxis)) > 0.99 ? Math.sign(next.ax * dot(Z[end + 1], runAxis)) || 1 : 1;
      links[i].shift = mul(runAxis, side * SHOULDER_OFFSET * jr[i]);
    }
    i = end + 1;
  }

  const out: Cylinder[] = [];
  // The base: a short, wide drum on the floor frame.
  out.push({ a: P[0], b: add(P[0], mul(Z[0], BASE_H * k)), r: BASE_R * k, part: "base", capA: "body", capB: "body" });
  // The sideways links: tubes between the joint housings (offset as decided above).
  links.forEach((l, idx) => {
    const i = idx + 1;
    if (l.kind === "axial") return;
    const r = jr[Math.min(i, SOLID_JOINTS - 1)] * 0.8;
    const v = sub(P[i], P[i - 1]);
    const vl = len(v);
    // Start and end at the housings' surfaces rather than their centres, so a tube never pokes
    // through the far side of a housing when the two are painted back to front.
    const trimA = jr[i - 1] * 0.7;
    const trimB = jr[Math.min(i, SOLID_JOINTS - 1)] * 0.7;
    if (vl <= trimA + trimB + 1e-9) return;
    const u = mul(v, 1 / vl);
    out.push({ a: add(add(P[i - 1], l.shift), mul(u, trimA)), b: add(add(P[i], l.shift), mul(u, -trimB)), r, part: "tube", capA: "body", capB: "body" });
  });
  // The joint housings: along each joint's axis, spanning everything attached to it.
  for (let j = 1; j <= SOLID_JOINTS; j++) {
    const A = Z[j - 1];
    const r = jr[j - 1];
    const incoming = j === 1 ? null : links[j - 2];
    const outgoing = links[j - 1];
    const offs: number[] = [incoming ? dot(incoming.shift, A) : 0];
    let lo: number | null = null;
    let hi: number | null = null;
    if (outgoing.kind === "axial") {
      // The housing carries the link itself, ending on the next joint's centre (or the flange).
      offs.push(0);
      if (outgoing.ax >= 0) hi = outgoing.ax;
      else lo = outgoing.ax;
    } else offs.push(dot(outgoing.shift, A));
    const min = Math.min(...offs);
    const max = Math.max(...offs);
    lo ??= j === 1 ? 0 : min - OVERHANG * r;
    hi ??= max + OVERHANG * r;
    if (hi - lo < 1e-9) continue;
    const last = j === SOLID_JOINTS && outgoing.kind === "axial";
    out.push({
      a: add(P[j - 1], mul(A, lo)),
      b: add(P[j - 1], mul(A, hi)),
      r,
      part: "housing",
      capA: j === 1 ? "body" : last && outgoing.ax < 0 ? "flange" : "cap",
      capB: last && outgoing.ax >= 0 ? "flange" : "cap",
      joint: j,
    });
  }
  return out;
}

/** Two unit vectors perpendicular to `axis` (unit) and to each other. */
export function perpendiculars(axis: V): [V, V] {
  const helper: V = Math.abs(axis[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const u = cross(axis, helper);
  const un = len(u);
  const u1 = mul(u, 1 / un);
  return [u1, cross(axis, u1)];
}

/** Points around one end circle of a cylinder (world space). */
export function circlePoints(center: V, axis: V, r: number, steps = 20): V[] {
  const [u, v] = perpendiculars(axis);
  return Array.from({ length: steps }, (_, s) => {
    const t = (2 * Math.PI * s) / steps;
    return add(center, add(mul(u, r * Math.cos(t)), mul(v, r * Math.sin(t))));
  });
}

/** The convex hull of 2D points (Andrew's monotone chain), counter-clockwise, no repeats. */
export function convexHull(points: { x: number; y: number }[]): { x: number; y: number }[] {
  const pts = [...points].sort((p, q) => p.x - q.x || p.y - q.y);
  if (pts.length < 3) return pts;
  const crossZ = (o: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: { x: number; y: number }[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && crossZ(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: { x: number; y: number }[] = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && crossZ(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  upper.pop();
  lower.pop();
  return lower.concat(upper);
}
