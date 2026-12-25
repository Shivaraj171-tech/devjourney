// The robot arms road: the toys' maths and goals (lib/arms/toys.ts) and "Carry on" (lib/arms/road.ts).
import assert from "node:assert/strict";
import { test } from "node:test";
import { aboutTime, currentStop, ROAD } from "../arms/road.ts";
import { BOX, COPY, copyAt, copyOff, distance, framed, goodAsking, goodElbow, goodOverride, goodSorting, goodVisit, handPeak, leastAir, lookAt, grip, gripNeeded, hand, handSpeeds, holdTorque, labelUp, meeting, onBox, questions, rad, reach, restAfter, restful, rot2, smooth, smoothSpeed, sorted, SPARE, spareArm, sparest, stuck, topSpeed, TURN, verdict, wellTimed, wellTuned } from "../arms/toys.ts";

const near = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);
const steps = (from: number, to: number, by: number) => Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by);

test("turn: a quarter turn sends the label up, and only near 90°", () => {
  near(rot2(TURN)[1][0], 1);
  assert.deepEqual(steps(-180, 180, 1).filter((a) => labelUp(rad(a))), [87, 88, 89, 90, 91, 92, 93]);
});

test("hand: the box can be reached with whole-degree sliders, in both elbow poses", () => {
  const hits = steps(0, 150, 1).flatMap((a) => steps(-150, 150, 1).filter((b) => onBox(rad(a), rad(b))).map((b) => [a, b]));
  assert.ok(hits.some(([, b]) => b > 0) && hits.some(([, b]) => b < 0));
  assert.ok(!onBox(rad(20), rad(30)), "the starting pose is not already the answer");
});

test("speed: the straight arm loses a direction, the bent one doesn't", () => {
  near(handSpeeds(0).least, 0, 1e-7);
  near(handSpeeds(0).most, Math.hypot(0.9, 0.4), 1e-9);
  assert.ok(stuck(0) && !stuck(rad(5)) && !stuck(rad(90)) && !stuck(rad(150)));
});

test("reach: the angles put the hand on the box for both elbows, and null out of reach", () => {
  for (const up of [false, true]) {
    const q = reach([0.5, 0.4], up);
    assert.ok(q);
    near(distance(hand(q[0], q[1]).tip, [0.5, 0.4]), 0);
  }
  assert.ok(reach(BOX, false));
  assert.equal(reach([0.8, 0.5], false), null);
  assert.equal(reach([0.05, 0], false), null);
});

test("time: the smooth move ends where it should, and peaks at 15/8 of the average", () => {
  near(smooth(0), 0);
  near(smooth(1), 1);
  near(topSpeed(2), (1.875 * TURN) / 2);
  near((smooth(0.5001) - smooth(0.4999)) / 0.0002, 1.875, 1e-6);
  near(smoothSpeed(0, 2), 0);
  const good = steps(0.8, 4, 0.05).filter(wellTimed);
  assert.ok(good.length >= 2 && good.length <= 4, `${good}`);
});

test("weight: heaviest stretched out, free straight up", () => {
  near(holdTorque(0, 0), 9.81 * (2 * 0.25 + 1.5 * 0.7));
  assert.ok(restful(TURN, 0) && !restful(0, 0));
});

test("spring: the closed form's overshoot, and only some settings are well tuned", () => {
  const zeta = 4 / (2 * Math.sqrt(40));
  near(verdict(40, 4).overshoot, Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta * zeta)), 0.01);
  assert.equal(verdict(40, 0).settled, null);
  assert.ok(wellTuned(60, 12) && !wellTuned(40, 1) && !wellTuned(10, 25));
});

test("grip: slips, held, crushed, and the slipperiest box can't be held", () => {
  near(gripNeeded(0.5), 9.81);
  assert.deepEqual([4, 10, 15].map((f) => grip(f, 0.5)), ["slips", "held", "crushed"]);
  assert.ok(steps(0, 20, 0.5).every((f) => grip(f, 0.3) !== "held"));
});

test("dodge: a straight arm hits the post, a well folded one gets past on either side", () => {
  assert.ok(leastAir(0) < 0 && leastAir(rad(45)) < 0);
  assert.ok(leastAir(rad(110)) > 0 && leastAir(rad(-110)) > 0);
});

test("look: the box fills the square right above it at 40 cm, and not from the start", () => {
  assert.ok(framed(lookAt(0.22, -0.12, 0.4)));
  assert.ok(!framed(lookAt(0, 0, 0.9)) && !framed(lookAt(0.22, -0.12, 0.9)));
  assert.ok(lookAt(0, 0, 0.9).u > 320 && lookAt(0, 0, 0.9).v > 240);
});

test("override: 21 % is slow enough, 100 % is about a metre a second", () => {
  near(handPeak(100), 1.178, 1e-3);
  assert.deepEqual(steps(5, 100, 1).filter(goodOverride), [17, 18, 19, 20, 21]);
});

test("ask: every 8 steps is the rarest that stays within 2.5 cm, and the hand is always in reach", () => {
  assert.deepEqual(steps(1, 50, 1).filter(goodAsking), [8]);
  near(copyOff(50), 0.15);
  assert.equal(questions(8), 6);
  assert.equal(questions(50), 0);
  const { from, to } = COPY;
  for (const every of [1, 8, 50])
    for (const k of steps(0, 50, 1)) {
      const p = copyAt(k, every);
      assert.ok(reach(p, true), `step ${k}, asking every ${every}`);
      const off = Math.abs((p[0] - from[0]) * (to[1] - from[1]) - (p[1] - from[1]) * (to[0] - from[0])) / distance(from, to);
      assert.ok(off <= copyOff(every) + 1e-9);
    }
});

test("carry on: the furthest stop with work left, never back to one skipped on purpose", () => {
  const s = (...d: number[]) => d.map((done) => ({ done, total: 3 }));
  assert.equal(currentStop(s(0, 0, 0)), 0);
  assert.equal(currentStop(s(1, 0, 0)), 0);
  assert.equal(currentStop(s(3, 0, 0)), 1);
  assert.equal(currentStop(s(3, 0, 2)), 2);
  assert.equal(currentStop(s(3, 0, 3)), 1);
  assert.equal(currentStop(s(3, 3, 3)), -1);
  assert.equal(aboutTime(90), "about 2 hours");
  assert.equal(aboutTime(40), "about 40 minutes");
});

test("sort: three boxes come out only with a sensible cut and gap", () => {
  const good = steps(0, 20, 1).flatMap((cut) => steps(1, 20, 1).filter((gap) => goodSorting(cut / 100, gap / 100)).map((gap) => [cut, gap]));
  assert.deepEqual([...new Set(good.map(([cut]) => cut))], [2, 3]);
  assert.deepEqual([...new Set(good.map(([, gap]) => gap))], [2, 3, 4, 5, 6, 7, 8]);
  assert.equal(sorted(0, 0.2).length, 1);
  assert.equal(sorted(0.2, 0.05).length, 0);
});

test("near: 1.3 m/s is the fastest that leaves 20 cm, and the arm only ever comes closer", () => {
  assert.deepEqual(steps(1, 20, 1).filter((v) => goodVisit(v / 10)), [13]);
  near(meeting(1.5, restAfter(1.5)).arm, 0.15 + 0.375);
  near(meeting(1.5, restAfter(1.5)).person, 0.96);
  assert.ok(meeting(2, restAfter(2)).gap < 0);
  for (const t of steps(0, 0.6, 0.05)) assert.ok(meeting(1.5, t + 0.05).arm >= meeting(1.5, t).arm);
});

test("spare: the cup never moves, and only a small range of poses is clear of both posts", () => {
  const good = steps(-40, 125, 1).filter(goodElbow);
  assert.ok(good.length >= 3 && good.length <= 15, `${good.length} poses`);
  assert.equal(good.at(-1)! - good[0], good.length - 1, "one range without gaps");
  assert.ok(!goodElbow(0) && good.includes(72));
  for (const turn of steps(-40, 125, 5)) {
    const arm = spareArm(turn)!;
    assert.deepEqual(arm[3], SPARE.cup);
    near(distance(arm[0], arm[1]), 0.5);
    near(distance(arm[1], arm[2]), 0.4);
    near(distance(arm[2], arm[3]), SPARE.last);
    assert.ok(sparest(arm) >= 0);
  }
});

test("the road has all fifteen modules in order, each with its own toy", () => {
  const modules = ROAD.filter((s) => s.toy);
  assert.deepEqual(modules.map((s) => s.floor), ["s41", "s42", "s43", "s44", "s45", "s46", "s47", "s48", "s51", "s52", "s53", "s54", "s55", "s56", "s57"]);
  assert.equal(new Set(modules.map((s) => s.toy)).size, 15);
});
