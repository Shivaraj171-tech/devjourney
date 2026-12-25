import assert from "node:assert/strict";
import { test } from "node:test";
import type { MockExam } from "../content/types.ts";
import { clockText, nextTopic, scoreMock, secondsLeft, topicRows, topMistakes, type TopicInput } from "../game/examReport.ts";
import { parseMockSaved, startRun, submitRun } from "../game/mockSaved.ts";
import { EMPTY_WALK, parseWalkSaved, withSlip } from "../game/walkthroughSaved.ts";

const TRANSPOSE = "That's the transpose.";
const paper: MockExam = {
  id: "mock-t",
  title: "Test paper",
  minutes: 30,
  intro: "",
  verify: "",
  total: 5,
  questions: [
    {
      id: "q1",
      title: "Frames",
      practice: "s49-t01",
      practiceTitle: "Frames on the packing table",
      problem: "",
      solution: "",
      parts: [
        { id: "a", ask: "R", marks: 2, answer: { kind: "matrix", answer: [[0, 1], [-1, 0]], tol: 0.01 }, mistakes: [{ answer: [[0, -1], [1, 0]], say: TRANSPOSE }] },
        { id: "b", ask: "which", marks: 1, answer: { kind: "choice", choices: ["x", "y"], answer: 1 }, mistakes: [] },
      ],
    },
    {
      id: "q2",
      title: "Rates",
      practice: "s49-t04",
      practiceTitle: "Euler rates",
      problem: "",
      solution: "",
      parts: [{ id: "a", ask: "|w|", marks: 2, answer: { kind: "number", answer: 0.5, tol: 0.01 }, mistakes: [] }],
    },
  ],
};

test("topicRows: a mock question on a ticket without a walkthrough gets its own row, once the paper was sat", () => {
  const grasp: MockExam = { ...paper, questions: [{ ...paper.questions[1], practice: "s48-t02", practiceTitle: "Lost on the way up" }] };
  assert.deepEqual(topicRows([], []), []);
  const [row, ...rest] = topicRows([], [{ exam: grasp, score: scoreMock(grasp, {}) }]);
  assert.equal(rest.length, 0);
  assert.deepEqual([row.ticketId, row.title, row.status, row.why], ["s48-t02", "Lost on the way up", "weak", "2 marks dropped in the mock"]);
});

test("scoreMock: whole marks per part, blank and unreadable score 0, known mistakes are named", () => {
  const r = scoreMock(paper, {
    "q1.a": { typed: ["0", "-1", "1", "0"], picked: null },
    "q1.b": { typed: [], picked: 1 },
    "q2.a": { typed: ["half"], picked: null },
  });
  assert.equal(r.score, 1);
  assert.equal(r.total, 5);
  assert.equal(r.parts["q1.a"].verdict, "wrong");
  assert.equal(r.parts["q1.a"].mistake, TRANSPOSE);
  assert.equal(r.parts["q1.b"].verdict, "right");
  assert.equal(r.parts["q2.a"].verdict, "unreadable");
  assert.deepEqual(r.byQuestion, { q1: { score: 1, total: 3 }, q2: { score: 0, total: 2 } });
  const blank = scoreMock(paper, {});
  assert.equal(blank.score, 0);
  assert.equal(blank.parts["q2.a"].verdict, "blank");
  const full = scoreMock(paper, { "q1.a": { typed: ["0", "1", "-1", "0"], picked: null }, "q1.b": { typed: [], picked: 1 }, "q2.a": { typed: ["1/2"], picked: null } });
  assert.equal(full.score, 5);
});

test("the clock counts down in whole seconds and never below zero", () => {
  assert.equal(secondsLeft(10_000, 0), 10);
  assert.equal(secondsLeft(10_000, 9_001), 1);
  assert.equal(secondsLeft(10_000, 20_000), 0);
  assert.equal(clockText(90 * 60), "1:30:00");
  assert.equal(clockText(65), "1:05");
  assert.equal(clockText(0), "0:00");
});

test("topic rows: no data means no rating; the weaker of walkthrough and mock wins", () => {
  const topics: TopicInput[] = [
    { ticketId: "s49-t01", title: "Frames on the packing table", topic: "Transforms", stepCount: 4, solved: true, saved: { done: ["a", "b", "c", "d"], firstTry: ["a", "b", "c", "d"], shown: [], slips: {} } },
    { ticketId: "s49-t04", title: "Euler rates", topic: "Euler rates", stepCount: 4, solved: false, saved: { done: ["a", "b"], firstTry: ["a"], shown: ["b"], slips: { b: [TRANSPOSE, ""] } } },
    { ticketId: "s49-t05", title: "DH", topic: "DH", stepCount: 3, solved: false, saved: EMPTY_WALK },
  ];
  const last = scoreMock(paper, { "q1.a": { typed: ["0", "-1", "1", "0"], picked: null }, "q1.b": { typed: [], picked: 1 }, "q2.a": { typed: ["0.5"], picked: null } });
  const rows = topicRows(topics, [{ exam: paper, score: last }]);
  // Walkthrough perfect, but 2 of 3 marks dropped in the mock: weak.
  assert.equal(rows[0].status, "weak");
  assert.equal(rows[0].mockLost, 2);
  assert.match(rows[0].why, /2 marks dropped in the mock/);
  // 1 of 2 finished steps right first time: shaky, although the mock part was right.
  assert.equal(rows[1].status, "shaky");
  assert.match(rows[1].why, /2 of 4 steps done, 1 right first time, 1 answer shown, full marks in the mock/);
  assert.equal(rows[2].status, "not-started");
  assert.equal(rows[2].why, "not tried yet");
  assert.equal(topicRows(topics)[0].status, "strong");
  assert.equal(nextTopic(rows)?.ticketId, "s49-t01");
  const top = topMistakes(topics, [{ exam: paper, score: last }]);
  assert.deepEqual(top.map((m) => [m.say, m.count]), [[TRANSPOSE, 2]]);
});

test("saved notes survive junk and older saves", () => {
  assert.deepEqual(parseWalkSaved(null), EMPTY_WALK);
  assert.deepEqual(parseWalkSaved("{not json"), EMPTY_WALK);
  const old = parseWalkSaved(JSON.stringify({ done: ["a"], firstTry: ["a"], shown: [] }));
  assert.deepEqual(old.slips, {});
  const s = withSlip(withSlip(old, "b", TRANSPOSE), "b", "");
  assert.deepEqual(s.slips, { b: [TRANSPOSE, ""] });

  const run = startRun(parseMockSaved(null), 1_000, 30);
  assert.equal(run.running?.endsAt, 1_000 + 30 * 60_000);
  const done = submitRun({ ...run, running: { ...run.running!, entries: { "q1.b": { typed: [], picked: 1 } } } }, 10_000_000);
  assert.equal(done.running, null);
  assert.equal(done.attempts.length, 1);
  // Handed in late (the tab was closed): the time stops at the end of the clock.
  assert.equal(done.attempts[0].submittedAt, 1_000 + 30 * 60_000);
  assert.deepEqual(parseMockSaved(JSON.stringify(done)), done);
  assert.deepEqual(parseMockSaved(JSON.stringify({ running: { startedAt: "x" }, attempts: [null, 3] })), { running: null, attempts: [], first: null, sits: 0 });

  // The first sitting is kept for good, however many retakes push it out of the list.
  assert.equal(done.sits, 1);
  assert.deepEqual(done.first, done.attempts[0]);
  let s2 = done;
  for (let k = 0; k < 7; k++) s2 = submitRun(startRun(s2, 20_000_000 + k, 30), 20_000_100 + k);
  assert.equal(s2.sits, 8);
  assert.equal(s2.attempts.length, 5);
  assert.deepEqual(s2.first, done.attempts[0]);
  // A save from before `first` existed: its oldest attempt stands in.
  const legacy = parseMockSaved(JSON.stringify({ running: null, attempts: done.attempts }));
  assert.deepEqual(legacy.first, done.attempts[0]);
  assert.equal(legacy.sits, 1);
});
