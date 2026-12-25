// The live figures in the Manipulators lessons (lib/figures/): the numbers they show agree with the
// worked examples in the lessons, and every figure draws cleanly over its whole slider range.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FIGURES, FIGURES_BY_MODULE } from "../figures/index.ts";
import { dotAt, MATHS, slopeOver } from "../figures/maths.ts";
import { deg, dot, rad, twoLink, X, Y, Z, type Pt } from "../figures/kit.ts";
import { gimbal, lerpAngle, twoTurns } from "../figures/m1.ts";
import { DH, dhMoves, PIVOT, screwMove, SCREW_V, wrist } from "../figures/m2.ts";
import { elbowSpeed, ellipse, slopes, threeLink, torques } from "../figures/m3.ts";
import { countSolutions, dlsGain, newton } from "../figures/m4.ts";
import { cubic, nearest, profile, twoWays, viaLegs } from "../figures/m5.ts";
import { hold, inertia, slowed, swing } from "../figures/m6.ts";
import { lidForces, lift, rest, step } from "../figures/m7.ts";
import { growTree, poseMap, roll, search } from "../figures/m9.ts";
import { lateOffset, pixel, seemsAt, servoRun } from "../figures/m10.ts";
import { child, driven } from "../figures/m11.ts";
import { fit as rigidFit, hangs, heapCount, inCells, place as laid, settled, turnedOff, vote } from "../figures/m13.ts";
import { bestShare, blendSpread, calmOrQuick, doubts, gapParts, touchSpeed } from "../figures/m14.ts";
import { clearWish, drift, elbowGap, laps, least, lineWithWish, places, rows, samePlace, shares, times } from "../figures/m15.ts";
import { drive, gap, lineError, nearest as mostSimilar, passPost, practised, rosa, strays, wilson } from "../figures/m12.ts";
import { coneEdges, ENOUGH, epsilon, gripForce, hull, liftHeight, wedge, widestGap } from "../figures/m8.ts";

const near = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);
const same = (a: number[], b: number[], tol = 1e-9) => a.forEach((x, i) => near(x, b[i], tol));

test("every figure draws at every slider value, with finite numbers and nothing off the page", () => {
  assert.equal(FIGURES.size, MATHS.length + Object.values(FIGURES_BY_MODULE).flat().length, "ids are unique");
  for (const f of FIGURES.values()) {
    const start = Object.fromEntries(f.knobs.map((k) => [k.id, k.start]));
    for (const k of f.knobs) {
      assert.ok(k.start >= k.min && k.start <= k.max, `${f.id}.${k.id} starts in range`);
      const n = Math.min(40, Math.round((k.max - k.min) / k.step));
      for (let i = 0; i <= n; i++) {
        const v = k.min + Math.round(((k.max - k.min) * i) / n / k.step) * k.step;
        const { panels, reading } = f.draw({ ...start, [k.id]: v });
        assert.doesNotMatch(reading, /NaN|undefined|Infinity/, `${f.id} at ${k.id} = ${v}`);
        for (const p of panels)
          for (const s of p.shapes) {
            const pts = s.k === "path" ? s.pts : s.k === "arrow" ? [s.from, s.to] : [s.at];
            for (const q of pts) {
              assert.ok(q.every(Number.isFinite), `${f.id} at ${k.id} = ${v}`);
              if (s.k !== "path") assert.ok(q[0] >= 0 && q[0] <= p.w && q[1] >= 0 && q[1] <= p.h, `${f.id} at ${k.id} = ${v}: ${s.k} at ${q} is outside ${p.w} x ${p.h}`);
            }
          }
      }
    }
    if (f.play) assert.ok(f.knobs.some((k) => k.id === f.play?.knob), f.id);
  }
});

test("maths: the dot product changes sign at 90 degrees, and the slope settles on 2", () => {
  near(dotAt(60), 0.75);
  near(dotAt(90), 0);
  assert.ok(dotAt(120) < 0);
  near(slopeOver(1), 3);
  near(slopeOver(0.02), 2.02);
});

test("m1: two quarter turns, gimbal lock, and the blend that rushes the middle", () => {
  same(twoTurns(Z, X, 2)(X), Z);
  same(twoTurns(X, Z, 2)(X), Y);
  near(gimbal(rad(37), rad(90)).apart, 0, 1e-7);
  near(deg(gimbal(rad(37), rad(20)).apart), 70);
  near(lerpAngle(0.5, 2), 1);
  assert.ok(lerpAngle(0.1, 2) < 0.2 && lerpAngle(0.9, 2) > 1.8);
});

test("m2: the DH matrix of the lesson, a still wrist centre, and G(θ) v", () => {
  const { o, x, z } = dhMoves(4);
  const [ct, st, ca, sa] = [Math.cos(DH.theta), Math.sin(DH.theta), Math.cos(DH.alpha), Math.sin(DH.alpha)];
  same(o, [DH.a * ct, DH.a * st, DH.d]);
  same(x, [ct, st, 0]);
  same(z, [st * sa, -ct * sa, ca]);
  same(wrist(0.3, 1, -2).centre.o, wrist(2, -1, 1).centre.o);
  near(dot(wrist(0.3, 1, -2).flange.z, wrist(0.3, 1, 5).flange.z), 1);
  const q = 1.1;
  const [vx, vy] = SCREW_V;
  same(screwMove(q), [Math.sin(q) * vx - (1 - Math.cos(q)) * vy, (1 - Math.cos(q)) * vx + Math.sin(q) * vy]);
  same(screwMove(Math.PI), [2 * PIVOT[0], 2 * PIVOT[1]]);
});

test("m3: error orders, columns, elbow speed, the ellipse and lever arms against finite differences", () => {
  const err = (h: number) => ({ f: Math.abs(slopes(h).forward - slopes(h).exact), c: Math.abs(slopes(h).central - slopes(h).exact) });
  near(err(0.05).f / err(0.1).f, 0.5, 0.02);
  near(err(0.05).c / err(0.1).c, 0.25, 0.01);
  const q = [0.3, 0.7, -0.4];
  const h = 1e-6;
  for (const j of [0, 1, 2]) {
    const at = (s: number) => threeLink(q.map((x, i) => (i === j ? x + s : x)));
    const [a, b, p] = [at(h)[3], at(-h)[3], at(0)];
    same([(a[0] - b[0]) / (2 * h), (a[1] - b[1]) / (2 * h)], [-(p[3][1] - p[j][1]), p[3][0] - p[j][0]], 1e-8);
  }
  const r = (x: number) => Math.hypot(...twoLink(0, x)[2]);
  near(elbowSpeed(0.8) * Math.abs((r(0.8 + h) - r(0.8 - h)) / (2 * h)), 0.1, 1e-7);
  const E = ellipse(0.4, 1.1);
  near(E.long * E.short, 0.5 * 0.4 * Math.sin(1.1));
  // Straight arm: J J^T has the one eigenvalue 0.9² + 0.4².
  near(ellipse(0, 0).long, Math.hypot(0.9, 0.4));
  near(ellipse(0, 0).short, 0);
  // The lesson's concept check: 10 N along x at (0, 90°) costs -4 N m on each joint.
  same(torques(0, Math.PI / 2, [10, 0]), [-4, -4]);
});

test("m4: solution counts, Newton's errors and the damping peak from the lessons", () => {
  const cases: [Pt, number][] = [[[0.6, 0.2], 2], [[0.9, 0], 1], [[0.1, 0], 1], [[0.05, 0], 0], [[1.2, 0.3], 0]];
  for (const [p, n] of cases) assert.equal(countSolutions(p), n, String(p));
  assert.deepEqual(newton(4).map((s) => s.err.toExponential(0)), ["4e-1", "1e-1", "2e-2", "4e-4", "2e-7"]);
  near(dlsGain(1, 0.1), 0.99, 0.001);
  near(dlsGain(0.01, 0.1), 0.99, 0.001);
  near(dlsGain(0.2, 0.2), 1 / 0.4);
});

test("m5: cubic ends, the lesson's profiles, the 14 cm bulge and the short way round", () => {
  const c = cubic(0, 1, 0.5, 0, 2);
  same([c.x(2), c.v(2), c.x(0), c.v(0)], [1, 0, 0, 0.5]);
  const [one, two] = viaLegs(0.8);
  same([one.x(1), one.v(1), two.x(1), two.v(1)], [two.x(0), two.v(0), 1.6, 0]);
  same(Object.values(profile(1.4)), [0.95, 0.25, 2]);
  same(Object.values(profile(0.2)), [0.316, 0.158, 1.265], 5e-4);
  near(twoWays(0.5).off, 0.14, 0.005);
  same(twoWays(0.3).task[2], [0.7 - 0.3 * 0.6, 0.1 + 0.3 * 0.6]);
  near(nearest(177.6, -179.4), 180.6);
  near(nearest(-179, 179), -181);
});

test("m6: holding torques, inertias, the slowed lift and the two Eulers", () => {
  const poses: [number, number, number, number][] = [[0, 0, 15.21, 2.94], [90, -90, 2.94, 2.94], [30, 150, 7.68, -2.94], [-90, 0, 0, 0]];
  for (const [a, b, s, e] of poses) same(hold(rad(a), rad(b)), [s, e], 0.006);
  for (const [a, sum] of [[0, 0.922], [90, 0.622], [150, 0.362], [180, 0.322]]) near(inertia(rad(a)).upper + inertia(rad(a)).fore, sum, 6e-4);
  near(slowed(1.45), 27.84, 0.005);
  near(slowed(2.324), 20, 0.01);
  const end = (first: boolean, dt: number) => swing(first, dt).energy.at(-1)?.[1] ?? 0;
  same([end(false, 0.1), end(true, 0.1), end(false, 0.01), end(true, 0.01)], [3.658, 0.484, 0.611, 0.498], 6e-4);
});

test("m7: overshoot, sag, windup and the lid match the lessons", () => {
  const over = (z: number) => Math.max(...step(z).map((p) => p[1])) - 1;
  same([over(0.3), over(0.7)], [0.37, 0.05], 0.006);
  near(rest(40), 0.2064, 5e-5);
  const past = (wait: boolean) => Math.max(...lift(20, wait, 12).map((p) => p[1])) - 2;
  same([past(false), past(true)], [0.59, 0.19], 0.006);
  const f = lidForces(rad(30));
  same([f.tableParts.into, f.tableParts.side, f.lidParts.into, f.lidParts.side], [5.25, -5.63, 2, 0], 0.006);
});

test("m8: the wedge window, closure, the grasp score and the race", () => {
  assert.deepEqual([0, 5, 11, 17.5, 24, 30, 35].map((t) => wedge(t, 0.45).holds), [false, false, true, true, true, false, false]);
  assert.ok(widestGap([70, 200, 320]).gap < 180);
  near(widestGap([70, 200, 130]).gap, 230);
  // Three even pushes without friction: a triangle whose inner circle has radius 1/2.
  near(epsilon(hull(coneEdges([30, 150, 270], 0))), 0.5);
  // Two opposed fingers can answer a sideways knock only by friction.
  near(epsilon(hull(coneEdges([0, 180], 0.3))), 0.3);
  assert.equal(epsilon(hull(coneEdges([30, 150, 90], 0.1))), 0);
  same([gripForce(0.1), gripForce(0.2), gripForce(0.4)], [5.9, 10.1, 15.4], 0.05);
  same([liftHeight(0.1), liftHeight(0.2), liftHeight(0.4)], [0.012, 0.063, 0.188], 6e-4);
  near(gripForce(ENOUGH), 13.9);
});

test("m9: the map, both searches and the tree give the numbers the lessons quote", () => {
  assert.equal(poseMap().flat().filter(Boolean).length, 136);
  assert.deepEqual([search(true).way.length - 1, search(true).order.length], [56, 708]);
  assert.equal(search(false).way.length - 1, 106);
  assert.ok(growTree(640).goal > 0);
  const stuck = (y: number) => !roll([0.05, 0], [0.7, 0], [0.4, y]).arrived;
  assert.ok(stuck(0) && !stuck(0.01) && !stuck(-0.01));
});

test("m10: pixels, the parallax miss, the late offset and the servo match the tickets", () => {
  same([pixel(0.2, 1), pixel(0.2, 2), pixel(0.2, 4)], [440, 380, 350]);
  near(seemsAt(0.5, 0.2), 0.6);
  const [x, y] = lateOffset([0, 0], Math.PI / 2);
  near(Math.hypot(x, y), 0.08 * Math.SQRT2);
  same(lateOffset([0.3, 0.1], 0), [0.3, 0.1]);
  // Five steps of 0.1 s at k = 2 leave the 32.8 % the lesson prints.
  near(servoRun(2, 0, 0.5, 0.1)[5] / 200, 0.32768);
  // With an old picture: calm below k · age = 1/e, growing swings above pi/2.
  assert.ok(Math.min(...servoRun(1.5, 0.2)) >= 0);
  assert.ok(Math.min(...servoRun(5, 0.2)) < -20);
  assert.ok(Math.max(...servoRun(10, 0.2).slice(-100).map(Math.abs)) > 200);
});

test("m11: both orders and the slow move give the numbers the lessons quote", () => {
  same(child(Math.PI / 2, true)[1], [0.4, 0.3]);
  same(child(Math.PI / 2, false)[1], [0, 0.7]);
  same(child(0, true)[1], child(0, false)[1]);
  const planned = driven(1, true);
  same(driven(0.25, true).map((p) => p[1]), planned.map((p) => p[1]));
  same(driven(0.25, true).map((p) => p[0] / 4), planned.map((p) => p[0]));
  assert.ok(Math.max(...driven(0.25, false).map((p, i) => Math.abs(p[1] - planned[i][1]))) > 0.25);
});

test("m12: the line, the drift cure, the post and the ranges give the numbers the lessons quote", () => {
  assert.ok(lineError(0.2, -0.008) < 0.0015 && lineError(0.17, 0) > 0.002);
  assert.deepEqual(mostSimilar([{ seen: [0, 200], step: [1, 0] }, { seen: [0.6, 201], step: [3, 0] }, { seen: [0.6, 1200], step: [1, 0] }], [0.05, 201]), [1, 0]);
  near(drive(rosa, [0, 0]).at(-1)![0], 0.5);
  near(strays(practised(0)) * 100, 2.7, 0.35);
  assert.ok(strays(practised(3)) < 0.005 && strays(practised(3)) < strays(practised(0)));
  assert.ok(gap(passPost(0, false)) < 0 && gap(passPost(0.0025, false, 20)) < 0);
  for (let y = -1; y <= 1; y += 0.25) assert.ok(gap(passPost(y / 100, true, 20)) > 0.05, `start at ${y} cm`);
  same(wilson(0.9, 10), [0.596, 0.982], 1e-3);
  same([wilson(1, 10)[0]], [0.722], 1e-3);
});

test("m13: the hill, the cells, the votes, the heaps and the walk give the numbers the lessons quote", () => {
  near(hangs(Math.hypot(32 / 60, 24 / 60), 1), 0.202, 1e-3);
  assert.deepEqual([...inCells(1, Math.floor).values()], Array(10).fill(10));
  assert.equal(inCells(1, Math.trunc).get(0), 20);
  const all = Array.from({ length: 23 }, (_, b) => Array.from({ length: 41 }, (_, r) => ({ b: b - 14, r, ...vote(b - 14, r) }))).flat();
  const least = all.reduce((x, y) => (y.squares < x.squares ? y : x));
  const most = all.reduce((x, y) => (y.close > x.close ? y : x));
  assert.ok(least.r > 20 && least.close < 5, "the smallest squares belong to a tilted line");
  assert.deepEqual([most.b, most.r, most.close], [0, 0, 17]);
  assert.deepEqual([0.5, 1, 2.5, 3, 5].map(heapCount), [110, 4, 4, 3, 1]);
  const pose = { angle: 0.5, at: [6, -2] as [number, number] };
  const part: [number, number][] = [[0, 0], [2, 0], [0, 1]];
  const found = rigidFit(part, part.map((p) => laid(pose, p)));
  same([found.angle, ...found.at], [0.5, 6, -2]);
  assert.ok(turnedOff(settled(25, 50).pose) < 1.5 && settled(25, 50).gap < 0.11);
  assert.ok(turnedOff(settled(25, 180).pose) > 170 && settled(25, 180).gap > 0.9);
});

test("m14: calm and late, the best share, the doubt, the gap and the touch give the numbers the lessons quote", () => {
  const [few, many] = [calmOrQuick(5), calmOrQuick(21)];
  assert.ok(many.trembles < few.trembles / 1.7 && many.late > few.late + 5);
  near(bestShare(2, 10), 1 / 26);
  near(blendSpread(2, 10, 1 / 26), 1.96, 0.005);
  for (const b of [1, 3, 10]) assert.ok(blendSpread(2, b, bestShare(2, b)) < 2 && blendSpread(2, b, bestShare(2, b)) <= blendSpread(2, b, bestShare(2, b) + 0.01));
  near(doubts(0.3, 500).after[500], 1.08, 0.005);
  assert.ok(doubts(0, 30).after[30] < 0.75);
  near(gapParts(1.5, 0.1).walks, 0.96);
  for (let v = 0.1; v <= 2.01; v += 0.1) for (let r = 0.05; r <= 0.501; r += 0.05) assert.ok(gapParts(v, r).walks > gapParts(v, r).rolls);
  same([touchSpeed(280, 75000, 15, 0.6), touchSpeed(140, 75000, 15)], [1.35, 0.13], 0.005);
});

test("m15: the hand stays, the wish does no harm, the elbow gives way and the pose comes home", () => {
  const hand = places([1.5, -1.8, 1.0])[3];
  for (let t = -40; t <= 120; t += 5) same(places(samePlace(t)!)[3], hand);
  const J = rows([0.6, 0.9, 0.8]);
  same(times(J, least(J, [0.1, -0.05], [10, 1, 0.2])), [0.1, -0.05]);
  assert.ok(Math.abs(lineWithWish(0.4, false).way.at(-1)![1] - hand[1]) > 0.2);
  assert.ok(Math.abs(lineWithWish(0.4, true).way.at(-1)![1] - hand[1]) < 0.001);
  near(elbowGap(laps(1, () => [0, 0, 0])), 0.045, 0.003);
  assert.ok(elbowGap(laps(1, (q) => clearWish(q, 20))) > 0.1);
  same(shares(1), [0.153, 0.049, -0.247], 0.001);
  assert.ok(Math.abs(shares(10)[0]) < 0.03);
  assert.ok(Math.abs(drift(20, false)) > 15 && Math.abs(drift(20, true)) < 1.5);
});
