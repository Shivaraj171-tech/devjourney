import assert from "node:assert/strict";
import { test } from "node:test";
import { answerText, cellCount, checkStep, parseNumber } from "../game/walkthrough.ts";

test("parseNumber reads numbers and paper-style expressions", () => {
  assert.equal(parseNumber("0.5"), 0.5);
  assert.equal(parseNumber(" -1 "), -1);
  assert.equal(parseNumber("1/2"), 0.5);
  assert.ok(Math.abs(parseNumber("sqrt(3)/2")! - 0.8660254) < 1e-6);
  assert.ok(Math.abs(parseNumber("-√2/2")! + 0.7071068) < 1e-6);
  assert.ok(Math.abs(parseNumber("pi/4")! - Math.PI / 4) < 1e-12);
  assert.ok(Math.abs(parseNumber("π")! - Math.PI) < 1e-12);
  assert.equal(parseNumber("2^3"), 8);
  assert.equal(parseNumber("-2^2"), -4);
  assert.equal(parseNumber("1e-3"), 0.001);
  assert.equal(parseNumber("0,5"), 0.5);
  assert.equal(parseNumber("(1+2)*3"), 9);
  assert.equal(parseNumber("−0.25"), -0.25);
  // Written-out products, degree signs and thousands separators, as students type them.
  assert.ok(Math.abs(parseNumber("2pi")! - 2 * Math.PI) < 1e-12);
  assert.ok(Math.abs(parseNumber("3sqrt(2)")! - 3 * Math.SQRT2) < 1e-12);
  assert.equal(parseNumber("2(1+1)"), 4);
  assert.equal(parseNumber("30°"), 30);
  assert.equal(parseNumber("-90 °"), -90);
  assert.equal(parseNumber("1,000"), 1000);
  assert.equal(parseNumber("12,500.5"), 12500.5);
  assert.equal(parseNumber("1,5"), 1.5);
  assert.equal(parseNumber("2-3"), -1);
});

test("parseNumber refuses anything else (and never evaluates code)", () => {
  for (const bad of ["", "abc", "1/", "sqrt", "2..3", "alert(1)", "1)", "(1", "cos(30)", "1/0"]) assert.equal(parseNumber(bad), null, bad);
});

test("checkStep: numbers within tolerance pass; each wrong box is named", () => {
  const vec = { kind: "vector" as const, answer: [0, 1, 0.5], tol: 0.01 };
  assert.deepEqual(checkStep(vec, ["0", "1", "1/2"], null), { ok: true });
  assert.deepEqual(checkStep(vec, ["0", "1.005", "0.5"], null), { ok: true });
  assert.deepEqual(checkStep(vec, ["0", "-1", "0.5"], null), { ok: false, reason: "wrong", cells: [1] });
  assert.deepEqual(checkStep(vec, ["0", "x", ""], null), { ok: false, reason: "unreadable", cells: [1, 2] });
});

test("checkStep: an answer listed under 'also' is right too", () => {
  const dh = { kind: "vector" as const, answer: [90, 90], tol: 0.5, also: [[-90, -90]] };
  assert.deepEqual(checkStep(dh, ["90", "90"], null), { ok: true });
  assert.deepEqual(checkStep(dh, ["-90", "-90"], null), { ok: true });
  assert.deepEqual(checkStep(dh, ["90", "-90"], null), { ok: false, reason: "wrong", cells: [1] });
});

test("checkStep: a matrix is checked row by row, and a known mistake is explained", () => {
  const m = { kind: "matrix" as const, answer: [[0, -1], [1, 0]], tol: 0.01 };
  const mistakes = [{ answer: [[0, 1], [-1, 0]], say: "That's the transpose." }];
  assert.deepEqual(checkStep(m, ["0", "-1", "1", "0"], null, mistakes), { ok: true });
  assert.deepEqual(checkStep(m, ["0", "1", "-1", "0"], null, mistakes), { ok: false, reason: "wrong", cells: [1, 2], mistake: "That's the transpose." });
  assert.equal(cellCount(m), 4);
});

test("checkStep: choices and single numbers", () => {
  const c = { kind: "choice" as const, choices: ["a", "b"], answer: 1 };
  assert.deepEqual(checkStep(c, [], 1), { ok: true });
  assert.deepEqual(checkStep(c, [], 0), { ok: false, reason: "wrong", cells: [] });
  const n = { kind: "number" as const, answer: 0.3742, tol: 0.005, unit: "rad/s" };
  assert.deepEqual(checkStep(n, ["0.374"], null), { ok: true });
  assert.equal(answerText(n), "0.3742 rad/s");
  assert.equal(answerText({ kind: "matrix", answer: [[1, 0], [0, 1]], tol: 0 }), "[1, 0]\n[0, 1]");
});
