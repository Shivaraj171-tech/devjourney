// The robot arm exam and certificate (lib/arms/finish.ts).
import assert from "node:assert/strict";
import { test } from "node:test";
import { armsCertificate, betterExam, mark, PROJECT_XP, projectsXp, type ExamItem } from "../arms/finish.ts";

const item = (id: string, stop: string, answer: number): ExamItem => ({ id, stop, answer, prompt: "", choices: ["a", "b", "c"], explain: "" });
const items = [item("a", "m1", 0), item("b", "m1", 1), item("c", "m2", 2)];

test("mark: counts right answers and names each module to look at once", () => {
  assert.deepEqual(mark(items, { a: 0, b: 1, c: 2 }), { score: 3, total: 3, look: [] });
  assert.deepEqual(mark(items, { a: 1, b: 0 }), { score: 0, total: 3, look: ["m1", "m2"] });
});

test("a worse or equal try never replaces the saved one", () => {
  const old = { score: 14, total: 18, takenAt: "2026-01-01" };
  assert.equal(betterExam(old, { score: 14, total: 18, takenAt: "2026-02-01" }), old);
  assert.equal(betterExam(old, { score: 15, total: 18, takenAt: "2026-02-01" }).score, 15);
});

test("the certificate needs a passed exam and both projects, and carries the last day", () => {
  const exam = { score: 14, total: 18, takenAt: "2026-02-02T10:00:00.000Z" };
  const projects = { "whole-job": "2026-01-05T10:00:00.000Z", "past-the-posts": "2026-02-01T10:00:00.000Z" };
  assert.equal(armsCertificate({ exam, projects }, 14), exam.takenAt);
  assert.equal(armsCertificate({ exam, projects }, 15), null);
  assert.equal(armsCertificate({ exam, projects: { "whole-job": projects["whole-job"] } }, 14), null);
  assert.equal(armsCertificate(undefined, 14), null);
  assert.equal(projectsXp({ projects }), 2 * PROJECT_XP);
});
