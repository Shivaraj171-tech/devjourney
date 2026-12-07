import assert from "node:assert/strict";
import { test } from "node:test";
import { clampReach, conditionOf, deg, det2, fk, followAngles, ik, jacobian, rad, singularValues, velocityEllipse, wrap } from "../lab/arm2r.ts";

// Reference values computed with numpy (np.linalg.det / np.linalg.svd), l = (0.5, 0.4).
const arm = { l1: 0.5, l2: 0.4 };
const near = (a: number, b: number, tol = 5e-4) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

test("forward kinematics at the walkthrough pose (30°, 60°)", () => {
  const { elbow, tip } = fk(arm, [rad(30), rad(60)]);
  near(elbow[0], 0.433);
  near(elbow[1], 0.25);
  near(tip[0], 0.433);
  near(tip[1], 0.65);
});

test("Jacobian, det J and singular values match numpy", () => {
  const j = jacobian(arm, [rad(30), rad(60)]);
  near(j[0][0], -0.65);
  near(j[0][1], -0.4);
  near(j[1][0], 0.433);
  near(j[1][1], 0);
  near(det2(j), 0.1732);
  const [s1, s2] = singularValues(j);
  near(s1, 0.8537);
  near(s2, 0.2029);
  near(s1 * s2, Math.abs(det2(j)), 1e-9);
  const [a, b] = singularValues(jacobian(arm, [0, rad(90)]));
  near(a, 0.6986);
  near(b, 0.2863);
});

test("det J = l1 l2 sin q2, whatever q1", () => {
  for (const q1 of [-2, 0, 0.7, 3]) for (const q2 of [-2.5, -0.1, 0, 1, 3]) near(det2(jacobian(arm, [q1, q2])), 0.2 * Math.sin(q2), 1e-12);
});

test("straight arm: the ellipse collapses to a line", () => {
  const [, s2] = singularValues(jacobian(arm, [0.4, 0]));
  near(s2, 0, 1e-7);
  assert.equal(conditionOf(arm, [0.4, 0]), "singular");
  assert.equal(conditionOf(arm, [0.4, rad(90)]), "fine");
  assert.equal(conditionOf(arm, [0.4, rad(10)]), "near");
});

test("the ellipse is J times a circle of joint speeds", () => {
  const j = jacobian(arm, [rad(30), rad(60)]);
  const pts = velocityEllipse(j, 0.3, 8);
  near(pts[0][0], 0.3 * j[0][0], 1e-12);
  near(pts[0][1], 0.3 * j[1][0], 1e-12);
  const far = Math.max(...pts.map(([x, y]) => Math.hypot(x, y)));
  assert.ok(far <= 0.3 * singularValues(j)[0] + 1e-12);
});

test("IK gives back the pose, for both elbows", () => {
  const up = ik(arm, [0.4330127, 0.65], 1);
  near(deg(up[0]), 30, 1e-3);
  near(deg(up[1]), 60, 1e-3);
  const down = ik(arm, [0.4330127, 0.65], -1);
  near(deg(down[0]), 82.659, 1e-3);
  near(deg(down[1]), -60, 1e-3);
  const { tip } = fk(arm, down);
  near(tip[0], 0.4330127, 1e-6);
  near(tip[1], 0.65, 1e-6);
});

test("out-of-reach targets are pulled into the ring, never NaN", () => {
  for (const t of [[5, 5], [0, 0], [0.01, 0], [-0.9, 0]] as [number, number][]) {
    const q = ik(arm, t, 1);
    assert.ok(q.every(Number.isFinite));
    const r = Math.hypot(...clampReach(arm, t));
    assert.ok(r >= 0.1 && r <= 0.9);
  }
});

test("follow turns the short way round", () => {
  const q = followAngles([rad(170), 0], [rad(-170), 0], 0.5);
  near(deg(q[0]), 180, 1e-9);
  near(wrap(rad(190)), rad(-170), 1e-12);
});
