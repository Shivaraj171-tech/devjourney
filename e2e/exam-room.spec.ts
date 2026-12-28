// The exam room (/exam-room/, components/ExamRoom.tsx): the weak-topics report built from the
// exam walkthroughs and the last mock paper, and a timed mock paper (content/assessment/
// mock-exams). The paper is played from its YAML answers; one part gets a known mistake, which
// costs its marks, is named on the marked paper and shows up in the report. The clock survives a
// reload and hands the paper in when it runs out.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { load } from "js-yaml";
import { expect, test, type Page } from "@playwright/test";
import { seasonTickets, seedSolved, sideFloor, ticketUrl, trackPageErrors } from "./helpers";

type Answer =
  | { kind: "choice"; choices: string[]; answer: number }
  | { kind: "number" | "vector" | "matrix"; answer: number | number[] | number[][]; tol: number };
type Part = { id: string; marks: number; answer: Answer; mistakes?: { answer: number | number[] | number[][]; say: string }[] };
type Paper = { id: string; title: string; minutes: number; questions: { id: string; practice: string; parts: Part[] }[] };

const paper = load(readFileSync(join(__dirname, "..", "content", "assessment", "mock-exams", "mock-1.yaml"), "utf-8")) as Paper;
const total = paper.questions.reduce((n, q) => n + q.parts.reduce((k, p) => k + p.marks, 0), 0);
const floor = sideFloor("s49-exam-practice");
const paper2 = load(readFileSync(join(__dirname, "..", "content", "assessment", "mock-exams", "mock-2.yaml"), "utf-8")) as Paper;
const paper3 = load(readFileSync(join(__dirname, "..", "content", "assessment", "mock-exams", "mock-3.yaml"), "utf-8")) as Paper;
const paper4 = load(readFileSync(join(__dirname, "..", "content", "assessment", "mock-exams", "mock-4.yaml"), "utf-8")) as Paper;
/** Mock paper 1's card in the exam room (each paper has its own). */
const card1 = (page: Page) => page.locator('[data-testid="mock-card"][data-paper="mock-1"]');

const cells = (v: number | number[] | number[][]) => (Array.isArray(v) ? v.flat() : [v]).map(String);

async function answerPart(page: Page, qid: string, part: Part, value: number | number[] | number[][]) {
  const prefix = `mock-${qid}-${part.id}`;
  if (part.answer.kind === "choice") {
    await page.getByTestId(`${prefix}-choice-${value as number}`).click();
    return;
  }
  const typed = cells(value);
  for (let k = 0; k < typed.length; k++) await page.getByTestId(`${prefix}-cell-${k}`).fill(typed[k]);
}

test("content: two 40-mark mock papers whose questions point at real walkthroughs, with no question repeated", () => {
  expect(total).toBe(40);
  expect(paper2.questions.reduce((n, q) => n + q.parts.reduce((k, p) => k + p.marks, 0), 0)).toBe(40);
  const ids = new Set(floor.tickets.map((t) => t.id));
  for (const q of [...paper.questions, ...paper2.questions]) expect(ids.has(q.practice), q.practice).toBe(true);
  // Paper 2 also covers the Jacobian and inverse kinematics.
  expect(paper2.questions.map((q) => q.practice)).toEqual(expect.arrayContaining(["s49-t13", "s49-t14"]));
});

test("a newcomer: every topic 'Not tried', and the paper's size and time", async ({ page }) => {
  const errors = trackPageErrors(page);
  await page.goto("/exam-room/");
  await expect(page.getByTestId("weak-spots")).toBeVisible();
  for (const t of floor.tickets) await expect(page.getByTestId(`topic-${t.id}`)).toHaveAttribute("data-status", "not-started");
  await expect(page.getByTestId("weak-next")).toContainText("Frames on the packing table");
  await expect(card1(page)).toContainText(`${paper.questions.length} questions, 40 marks, ${paper.minutes} minutes`);
  await expect(page.getByTestId("mock-card")).toHaveCount(4);
  await expect(page.getByTestId("top-mistakes")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a slip in a walkthrough shows up in the report", async ({ page }) => {
  await page.goto(ticketUrl("s49-t01"));
  const walk = load(readFileSync(join(floor.tickets[0].dir, "walkthrough.yaml"), "utf-8")) as { steps: { id: string; answer: Answer; mistakes: { answer: number[][]; say: string }[] }[] };
  const step = walk.steps[0];
  const box = page.getByTestId(`walk-step-${step.id}`);
  const fill = async (v: number | number[] | number[][]) => {
    const typed = cells(v);
    for (let k = 0; k < typed.length; k++) await box.getByTestId(`walk-cell-${k}`).fill(typed[k]);
    await box.getByTestId("walk-check").click();
  };
  await fill(step.mistakes[0].answer);
  await expect(box.getByTestId("walk-feedback")).toContainText(step.mistakes[0].say.slice(0, 20));
  await fill(step.answer.answer as number[][]);
  await expect(box).toHaveAttribute("data-state", "done");

  await page.goto("/exam-room/");
  const row = page.getByTestId("topic-s49-t01");
  await expect(row).toHaveAttribute("data-status", "weak");
  await expect(row).toContainText(`1 of ${walk.steps.length} steps done, 0 right first time`);
  await expect(page.getByTestId("top-mistakes")).toContainText(step.mistakes[0].say);
  await expect(page.getByTestId("weak-next")).toContainText("Frames on the packing table");
});

test("the mock paper: answer, reload mid-paper, hand in, see the marks, the named mistake and where to revisit", async ({ page }) => {
  const errors = trackPageErrors(page);
  await page.goto("/exam-room/");
  await card1(page).getByTestId("mock-start").click();
  await expect(page.getByTestId("mock-paper")).toBeVisible();
  await expect(page.getByTestId("mock-clock")).toHaveText(/^1:(30:00|29:5\d)$/);

  // Every part right, except the first part that has a known mistake.
  const slipQ = paper.questions.find((q) => q.parts.some((p) => p.mistakes?.length))!;
  const slipP = slipQ.parts.find((p) => p.mistakes?.length)!;
  const first = paper.questions[0];
  await answerPart(page, first.id, first.parts[0], first.id === slipQ.id && first.parts[0] === slipP ? slipP.mistakes![0].answer : first.parts[0].answer.answer);

  // A reload keeps what was typed and the same clock.
  await page.reload();
  await card1(page).getByTestId("mock-resume").click();
  await expect(page.getByTestId(`mock-${first.id}-${first.parts[0].id}-cell-0`)).not.toHaveValue("");

  for (const q of paper.questions) {
    for (const p of q.parts) {
      if (q === first && p === first.parts[0]) continue;
      await answerPart(page, q.id, p, q === slipQ && p === slipP ? slipP.mistakes![0].answer : p.answer.answer);
    }
  }
  await page.getByTestId("mock-submit").click();
  await expect(page.getByTestId("mock-submit-box")).toContainText("Every part has an answer.");
  await page.getByTestId("mock-confirm").click();

  const results = page.getByTestId("mock-results");
  await expect(results).toBeVisible();
  await expect(page.getByTestId("mock-score")).toHaveText(`${40 - slipP.marks}/40`);
  const mark = page.getByTestId(`mock-mark-${slipQ.id}.${slipP.id}`);
  await expect(mark).toHaveAttribute("data-verdict", "wrong");
  await expect(mark).toContainText(slipP.mistakes![0].say.slice(0, 30));
  await expect(page.getByTestId(`mock-revisit-${slipQ.id}`)).toHaveAttribute("href", new RegExp(`/ticket/${slipQ.practice}/?$`));
  await expect(page.locator('[data-testid^="mock-revisit-"]')).toHaveCount(1);

  await page.getByTestId("mock-back").click();
  await expect(card1(page).getByTestId("mock-last")).toContainText(`First sitting: ${40 - slipP.marks}/40`);
  await expect(page.getByTestId(`topic-${slipQ.practice}`)).toContainText(`${slipP.marks} mark`);
  await expect(page.getByTestId("top-mistakes")).toContainText(slipP.mistakes![0].say.slice(0, 30));
  await expect(card1(page).getByTestId("mock-start")).toHaveText("Sit it again (practice)");
  await expect(card1(page).getByTestId("mock-retake-note")).toContainText("partly tests your memory");

  // A retake with every part right: the card shows it, but the report still counts the first sitting.
  await card1(page).getByTestId("mock-start").click();
  for (const q of paper.questions) for (const p of q.parts) await answerPart(page, q.id, p, p.answer.answer);
  await page.getByTestId("mock-submit").click();
  await page.getByTestId("mock-confirm").click();
  await expect(page.getByTestId("mock-score")).toHaveText("40/40");
  await page.getByTestId("mock-back").click();
  await expect(card1(page).getByTestId("mock-last")).toContainText(`First sitting: ${40 - slipP.marks}/40, latest of 2 sittings: 40/40`);
  await expect(page.getByTestId(`topic-${slipQ.practice}`)).toContainText(`${slipP.marks} mark`);
  expect(errors).toEqual([]);
});

test("when the clock runs out the paper is handed in as it stands", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-01T09:00:00") });
  await page.goto("/exam-room/");
  await card1(page).getByTestId("mock-start").click();
  const q = paper.questions[1];
  await answerPart(page, q.id, q.parts[0], q.parts[0].answer.answer);
  await page.clock.fastForward(`0${Math.floor(paper.minutes / 60)}:${String(paper.minutes % 60).padStart(2, "0")}:05`);
  await expect(page.getByTestId("mock-results")).toBeVisible();
  await expect(page.getByTestId("mock-score")).toHaveText(`${q.parts[0].marks}/40`);
  await expect(page.getByTestId(`mock-mark-${paper.questions[0].id}.${paper.questions[0].parts[0].id}`)).toHaveAttribute("data-verdict", "blank");
});

test("phone: the paper's 3×4 matrix fits a 390px screen and the clock stays in view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/exam-room/");
  await card1(page).getByTestId("mock-start").click();
  const q = paper.questions.find((x) => x.parts.some((p) => p.answer.kind === "matrix"))!;
  const p = q.parts.find((x) => x.answer.kind === "matrix")!;
  const grid = page.getByTestId(`mock-${q.id}-${p.id}-matrix`);
  await grid.scrollIntoViewIfNeeded();
  const box = await grid.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await expect(page.getByTestId("mock-clock")).toBeInViewport();
});

test("HQ: the exam floor's board links to the exam room", async ({ page }) => {
  // One merged story ticket: the HQ shows the side floors as boards.
  await seedSolved(page, seasonTickets("s01-first-week").slice(0, 1));
  const link = page.getByTestId("exam-room-link");
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/\/exam-room\/?$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Get exam ready");
});

test("mock paper 2: answered from its YAML, it scores 40/40, and the report uses it", async ({ page }) => {
  await page.goto("/exam-room/");
  await page.locator('[data-testid="mock-card"][data-paper="mock-2"]').getByTestId("mock-start").click();
  for (const q of paper2.questions) for (const p of q.parts) await answerPart(page, q.id, p, p.answer.answer);
  await page.getByTestId("mock-submit").click();
  await expect(page.getByTestId("mock-submit-box")).toContainText("Every part has an answer.");
  await page.getByTestId("mock-confirm").click();
  await expect(page.getByTestId("mock-score")).toHaveText("40/40");
  await page.getByTestId("mock-back").click();
  await expect(page.getByTestId("topic-s49-t13")).toContainText("full marks in the mock");
});

test("mock paper 3 (the later lectures): answered from its YAML, it scores 40/40", async ({ page }) => {
  await page.goto("/exam-room/");
  await page.locator('[data-testid="mock-card"][data-paper="mock-3"]').getByTestId("mock-start").click();
  for (const q of paper3.questions) for (const p of q.parts) await answerPart(page, q.id, p, p.answer.answer);
  await page.getByTestId("mock-submit").click();
  await page.getByTestId("mock-confirm").click();
  await expect(page.getByTestId("mock-score")).toHaveText("40/40");
  await page.getByTestId("mock-back").click();
  for (const t of ["s49-t15", "s49-t17", "s49-t18", "s49-t19"]) await expect(page.getByTestId(`topic-${t}`)).toContainText("full marks in the mock");
});

test("mock paper 4 (grasping and real cells): answered from its YAML, it scores 40/40", async ({ page }) => {
  await page.goto("/exam-room/");
  await page.locator('[data-testid="mock-card"][data-paper="mock-4"]').getByTestId("mock-start").click();
  for (const q of paper4.questions) for (const p of q.parts) await answerPart(page, q.id, p, p.answer.answer);
  await page.getByTestId("mock-submit").click();
  await page.getByTestId("mock-confirm").click();
  await expect(page.getByTestId("mock-score")).toHaveText("40/40");
  await page.getByTestId("mock-back").click();
  // Its questions practise module tickets, which get a row of their own now.
  for (const q of paper4.questions) await expect(page.getByTestId(`topic-${q.practice}`)).toContainText("full marks in the mock");
});

for (const saved of [false, true]) {
  test(`exam room opens without shifting at 1280px (saved progress: ${saved})`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    if (saved) await seedSolved(page, seasonTickets("s49-exam-practice").slice(0, 1));
    await page.goto("/exam-room/");
    await expect(page.getByTestId("mock-start").first()).toBeVisible();
    const shift = await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      return new Promise<number>((resolve) => {
        let score = 0;
        const collect = (entries: PerformanceEntry[]) => {
          for (const entry of entries) {
            const layout = entry as PerformanceEntry & { hadRecentInput: boolean; value: number };
            if (!layout.hadRecentInput) score += layout.value;
          }
        };
        const observer = new PerformanceObserver((list) => collect(list.getEntries()));
        observer.observe({ type: "layout-shift", buffered: true });
        requestAnimationFrame(() => {
          collect(observer.takeRecords());
          observer.disconnect();
          resolve(score);
        });
      });
    });
    expect(shift).toBeLessThan(0.02);
  });
}
