// The solid six-joint arm (lib/lab/armSolid.ts) and playback blending (lib/lab/view3d.ts itemAt).
import assert from "node:assert/strict";
import { test } from "node:test";
import { armSolids, convexHull, isSixAxisScene } from "../lab/armSolid.ts";
import { itemAt, smoothSteps } from "../lab/view3d.ts";
import { parseViz, type Frames3DItem, type Mat34 } from "../lab/viz.ts";

// UR e-Series (UR5e / UR7e) standard DH: (a, alpha, d), from Universal Robots' ROS 2 description.
const UR_DH: [number, number, number][] = [
  [0, Math.PI / 2, 0.1625],
  [-0.425, 0, 0],
  [-0.3922, 0, 0],
  [0, Math.PI / 2, 0.1333],
  [0, -Math.PI / 2, 0.0997],
  [0, 0, 0.0996],
];

type M4 = number[][];
const mul = (A: M4, B: M4): M4 => A.map((row) => B[0].map((_, j) => row.reduce((s, v, k) => s + v * B[k][j], 0)));
const dh = (a: number, alpha: number, d: number, th: number): M4 => [
  [Math.cos(th), -Math.sin(th) * Math.cos(alpha), Math.sin(th) * Math.sin(alpha), a * Math.cos(th)],
  [Math.sin(th), Math.cos(th) * Math.cos(alpha), -Math.cos(th) * Math.sin(alpha), a * Math.sin(th)],
  [0, Math.sin(alpha), Math.cos(alpha), d],
  [0, 0, 0, 1],
];
const top = (m: M4): Mat34 => [...m[0], ...m[1], ...m[2]];
function urFrames(q: number[]): Mat34[] {
  let T: M4 = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
  const out = [top(T)];
  UR_DH.forEach(([a, al, d], i) => {
    T = mul(T, dh(a, al, d, q[i]));
    out.push(top(T));
  });
  return out;
}
const origin = (m: Mat34) => [m[3], m[7], m[11]];
const dist = (p: number[], q: number[]) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

test("the UR home pose matches the published flange position", () => {
  const f = urFrames([0, 0, 0, 0, 0, 0]);
  // x = a2 + a3, y = -(d4 + d6), z = d1 - d5 (the lessons' HOME, s42-t06).
  assert.ok(dist(origin(f[6]), [-0.8172, -0.2329, 0.0628]) < 1e-9);
});

test("armSolids: a six-joint arm gets a base, six joint housings and two tubes", () => {
  const solids = armSolids(urFrames([0.3, -1.2, 1.5, -0.8, 1.1, 0.4]))!;
  assert.ok(solids);
  assert.equal(solids.filter((c) => c.part === "base").length, 1);
  assert.deepEqual(solids.filter((c) => c.part === "housing").map((c) => c.joint), [1, 2, 3, 4, 5, 6]);
  // The UR's upper arm and forearm: the two sideways links. The wrist links are carried by housings.
  assert.equal(solids.filter((c) => c.part === "tube").length, 2);
  for (const c of solids) {
    assert.ok(c.r > 0 && Number.isFinite(c.r));
    for (const v of [...c.a, ...c.b]) assert.ok(Number.isFinite(v));
  }
});

test("armSolids: every joint housing sits on its joint's axis (z of the frame before it)", () => {
  const f = urFrames([-1.7, -0.6, -1.9, 2.2, -0.5, 3.0]);
  for (const c of armSolids(f)!.filter((s) => s.part === "housing")) {
    const m = f[c.joint! - 1];
    const o = origin(m);
    const z = [m[2], m[6], m[10]];
    for (const end of [c.a, c.b]) {
      const d = [end[0] - o[0], end[1] - o[1], end[2] - o[2]];
      const along = d[0] * z[0] + d[1] * z[1] + d[2] * z[2];
      const off = Math.hypot(d[0] - along * z[0], d[1] - along * z[1], d[2] - along * z[2]);
      assert.ok(off < 1e-9, `joint ${c.joint}'s housing leaves its axis by ${off}`);
    }
  }
});

test("armSolids: the last housing ends exactly on the flange, painted as the tool flange", () => {
  const f = urFrames([2.5, -2.0, 0.7, -1.4, -2.3, -1.0]);
  const j6 = armSolids(f)!.find((c) => c.joint === 6)!;
  assert.ok(dist(j6.b, origin(f[6])) < 1e-12);
  assert.equal(j6.capB, "flange");
});

test("armSolids: the upper arm is stepped out sideways, towards the wrist's side", () => {
  const f = urFrames([0, 0, 0, 0, 0, 0]);
  const upper = armSolids(f)!.filter((c) => c.part === "tube")[0];
  const z1 = [f[1][2], f[1][6], f[1][10]];
  const side = (upper.a[0] - origin(f[1])[0]) * z1[0] + (upper.a[1] - origin(f[1])[1]) * z1[1] + (upper.a[2] - origin(f[1])[2]) * z1[2];
  assert.ok(side > 0.05 && side < 0.2, `offset ${side}`);
});

test("armSolids: sizes follow the arm (half the arm, half the body)", () => {
  const half = urFrames([0.4, -0.9, 1.2, 0.3, -0.7, 2.0]).map((m) => m.map((v, i) => (i % 4 === 3 ? v / 2 : v)));
  const full = armSolids(urFrames([0.4, -0.9, 1.2, 0.3, -0.7, 2.0]))!;
  const small = armSolids(half)!;
  full.forEach((c, i) => assert.ok(Math.abs(small[i].r - c.r / 2) < 1e-12));
});

test("armSolids: missing or degenerate frames fall back (null), other arms aren't six-joint", () => {
  const f = urFrames([0, 0, 0, 0, 0, 0]);
  assert.equal(armSolids([...f.slice(0, 3), null, ...f.slice(4)]), null);
  assert.equal(armSolids(f.map(() => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0])), null, "every joint at the origin: no arm to draw");
  assert.equal(armSolids(f.map((m) => m.map((v, i) => (i === 2 || i === 6 || i === 10 ? 0 : v)))), null, "no z axes");
  assert.equal(isSixAxisScene(f.slice(0, 4)), false);
  assert.equal(armSolids(f.slice(0, 4)), null);
});

test("convexHull: a square with an inside point", () => {
  const hull = convexHull([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0.5, y: 0.5 }, { x: 1, y: 1 }, { x: 0, y: 1 }]);
  assert.equal(hull.length, 4);
});

function armItem(scenes: Mat34[][]): Frames3DItem {
  const [it] = parseViz([
    {
      kind: "frames3d", name: "ur", title: "ur", caption: "", style: "arm", frames: scenes,
      axes: scenes[0].map(() => false), labels: [], links: [[0, 1]], trail: 6, scale: null, bad_bottom: false, truncated: false,
    },
  ]);
  return it as Frames3DItem;
}

test("itemAt: blends small steps between recorded frames, never big jumps", () => {
  const a = urFrames([0, 0, 0, 0, 0, 0]);
  const b = urFrames([0.05, 0, 0, 0, 0, 0]);
  const far = urFrames([2.5, -2.0, 0.7, -1.4, -2.3, -1.0]);
  const it = armItem([a, b, far]);
  const recorded = it.frames[0][6];
  const steps = smoothSteps(it, 0.15);
  assert.deepEqual(steps, [true, false]);
  const mid = itemAt(it, 0.5, steps);
  assert.equal(mid.frame, 0);
  const want = origin(urFrames([0.025, 0, 0, 0, 0, 0])[6]);
  assert.ok(dist(origin(mid.item.frames[0][6]!), want) < 2e-3, "half way: close to the half-way pose");
  assert.equal(it.frames[0][6], recorded, "the recording itself is untouched");
  assert.notEqual(mid.item.frames[0][6], recorded);
  const jump = itemAt(it, 1.5, steps);
  assert.equal(jump.item, it, "a big jump is shown as recorded");
  assert.equal(itemAt(it, 7, steps).frame, 2, "clamped to the last frame");
  assert.equal(itemAt(it, NaN, steps).frame, 0);
});
