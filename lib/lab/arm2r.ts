// The one model behind the interactive 2R figure (components/Arm2RExplorer.tsx).
// Every number the figure draws or prints comes from here, so the picture and
// the readout can never disagree. Angles in radians, lengths in metres.
// q1 is measured from the x axis, q2 from link 1 (relative), as in the s49 walkthroughs.

export type V2 = [number, number];
export type M2 = [[number, number], [number, number]];

export type Arm2R = { l1: number; l2: number };

/** Elbow and tip positions. */
export function fk({ l1, l2 }: Arm2R, [q1, q2]: V2): { elbow: V2; tip: V2 } {
  const elbow: V2 = [l1 * Math.cos(q1), l1 * Math.sin(q1)];
  const tip: V2 = [elbow[0] + l2 * Math.cos(q1 + q2), elbow[1] + l2 * Math.sin(q1 + q2)];
  return { elbow, tip };
}

/** J(q): column j is the tip velocity when only joint j turns at 1 rad/s. */
export function jacobian({ l1, l2 }: Arm2R, [q1, q2]: V2): M2 {
  const s1 = Math.sin(q1);
  const c1 = Math.cos(q1);
  const s12 = Math.sin(q1 + q2);
  const c12 = Math.cos(q1 + q2);
  return [
    [-l1 * s1 - l2 * s12, -l2 * s12],
    [l1 * c1 + l2 * c12, l2 * c12],
  ];
}

export const det2 = (m: M2) => m[0][0] * m[1][1] - m[0][1] * m[1][0];

/** Singular values of a 2x2 matrix, largest first (the half-axes of its velocity ellipse). */
export function singularValues(m: M2): V2 {
  const [[a, b], [c, d]] = m;
  // Eigenvalues of J Jᵀ: (t ± √(t² − 4 det²)) / 2, t = trace(J Jᵀ) = |J|_F².
  const t = a * a + b * b + c * c + d * d;
  const dt = det2(m);
  const root = Math.sqrt(Math.max(0, t * t - 4 * dt * dt));
  return [Math.sqrt((t + root) / 2), Math.sqrt(Math.max(0, (t - root) / 2))];
}

export const apply = (m: M2, [x, y]: V2): V2 => [m[0][0] * x + m[0][1] * y, m[1][0] * x + m[1][1] * y];

/** The tip velocities the joints can make with |q̇| = speed: J times a circle. */
export function velocityEllipse(m: M2, speed: number, steps = 64): V2[] {
  return Array.from({ length: steps }, (_, i) => {
    const t = (i / steps) * Math.PI * 2;
    return apply(m, [speed * Math.cos(t), speed * Math.sin(t)]);
  });
}

/** Pull a wanted tip position into the reachable ring (with a hair of margin, so IK never sees acos(±1.0000001)). */
export function clampReach({ l1, l2 }: Arm2R, [x, y]: V2, margin = 1e-6): V2 {
  const r = Math.hypot(x, y);
  const lo = Math.abs(l1 - l2) + margin;
  const hi = l1 + l2 - margin;
  if (r < 1e-12) return [lo, 0];
  const want = Math.min(hi, Math.max(lo, r));
  return [(x / r) * want, (y / r) * want];
}

/**
 * Inverse kinematics. `elbow` = +1 picks q2 ≥ 0 (elbow one way), −1 picks q2 ≤ 0.
 * The target is first pulled into reach, so this always returns a pose.
 */
export function ik(arm: Arm2R, target: V2, elbow: 1 | -1): V2 {
  const { l1, l2 } = arm;
  const [x, y] = clampReach(arm, target);
  const c2 = Math.min(1, Math.max(-1, (x * x + y * y - l1 * l1 - l2 * l2) / (2 * l1 * l2)));
  const q2 = elbow * Math.acos(c2);
  const q1 = Math.atan2(y, x) - Math.atan2(l2 * Math.sin(q2), l1 + l2 * Math.cos(q2));
  return [wrap(q1), q2];
}

/** An angle in (−π, π]. */
export function wrap(a: number): number {
  const w = Math.atan2(Math.sin(a), Math.cos(a));
  return w === -Math.PI ? Math.PI : w;
}

/** One step of a calm exponential follow: the share of the gap to close in dt seconds (time constant tau). */
export const followShare = (dt: number, tau: number) => 1 - Math.exp(-Math.max(0, dt) / tau);

/** Move angles a part of the way towards their target, the short way round. */
export function followAngles(from: V2, to: V2, share: number): V2 {
  return [wrap(from[0] + wrap(to[0] - from[0]) * share), from[1] + (to[1] - from[1]) * share];
}

/** How the arm is doing, in words: the same thresholds the figure uses for its colour. */
export function conditionOf(arm: Arm2R, q: V2): "singular" | "near" | "fine" {
  const w = Math.abs(det2(jacobian(arm, q)));
  const best = arm.l1 * arm.l2; // |det J| at q2 = ±90°
  if (w < 0.02 * best) return "singular";
  if (w < 0.25 * best) return "near";
  return "fine";
}

export const deg = (r: number) => (r * 180) / Math.PI;
export const rad = (d: number) => (d * Math.PI) / 180;
