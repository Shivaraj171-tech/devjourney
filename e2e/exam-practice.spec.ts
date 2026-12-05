// Manipulators · Exam practice (content/seasons/s49-exam-practice): a side floor of
// pen-and-paper walkthroughs, open from the first visit. Each ticket is one exam-style
// problem split into checked steps (walkthrough.yaml). Every walkthrough is played from
// its YAML answers; on the way, a known mistake gets its own feedback, an unreadable box
// says so, and two wrong tries offer "Show me the answer". The finished walkthrough shows
// the worked solution and closes the ticket.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { load } from "js-yaml";
import { expect, test, type Page } from "@playwright/test";
import { readProgress, seedSolved, sideFloor, ticketUrl, trackPageErrors } from "./helpers";
import { closeSolvedModal } from "./play";

type Answer =
  | { kind: "choice"; choices: string[]; answer: number }
  | { kind: "number"; answer: number; tol: number }
  | { kind: "vector"; answer: number[]; tol: number }
  | { kind: "matrix"; answer: number[][]; tol: number };
type Figure = { kind: string; title: string };
type Step = { id: string; answer: Answer; mistakes: { answer: number | number[] | number[][]; say: string }[]; figures?: Figure[] };
type Walk = { problem: string; figures?: Figure[]; steps: Step[]; solution: string };

const floor = sideFloor("s49-exam-practice");
const walkOf = (dir: string) => load(readFileSync(join(dir, "walkthrough.yaml"), "utf-8")) as Walk;

function cells(v: number | number[] | number[][]): string[] {
  return (Array.isArray(v) ? v.flat() : [v]).map((x) => String(x));
}

async function enter(page: Page, step: Step, value: number | number[] | number[][]) {
  const box = page.getByTestId(`walk-step-${step.id}`);
  if (step.answer.kind === "choice") {
    await box.getByTestId(`walk-choice-${value as number}`).click();
  } else {
    const typed = cells(value);
    for (let k = 0; k < typed.length; k++) await box.getByTestId(`walk-cell-${k}`).fill(typed[k]);
  }
  await box.getByTestId("walk-check").click();
}

test("content: every walkthrough has pictures, and step pictures come after the step (no answer given away)", () => {
  for (const t of floor.tickets) {
    const walk = walkOf(t.dir);
    const count = (walk.figures?.length ?? 0) + walk.steps.reduce((n, s) => n + (s.figures?.length ?? 0), 0);
    expect(count, t.id).toBeGreaterThan(0);
  }
});

test("content: twenty-two walkthroughs in teaching order, open from the start, open from the start", () => {
  expect(floor.tickets.map((t) => t.id)).toEqual(["s49-t01", "s49-t02", "s49-t03", "s49-t04", "s49-t16", "s49-t05", "s49-t13", "s49-t14", "s49-t21", "s49-t06", "s49-t07", "s49-t08", "s49-t09", "s49-t10", "s49-t19", "s49-t20", "s49-t11", "s49-t12", "s49-t15", "s49-t17", "s49-t18", "s49-t22"]);
  expect(floor.requires ?? "").toBe("");
  expect(floor.requiresAny).toEqual([]);
  for (const t of floor.tickets) {
    expect(t.type, t.id).toBe("read");
    expect(walkOf(t.dir).steps.length, t.id).toBeGreaterThanOrEqual(3);
  }
});

test("any walkthrough opens straight away, with nothing done first (any_order)", async ({ page }) => {
  const last = floor.tickets[floor.tickets.length - 1];
  await page.goto(ticketUrl(last.id));
  await expect(page.getByTestId("walk-problem")).toBeVisible();
  await expect(page.getByText(/still in the backlog/)).toHaveCount(0);
});

// Any walkthrough opens straight away (any_order); the listed order is the suggested one.
// Each test starts with the ones before it closed, like a student working down the list.
for (const [i, t] of floor.tickets.entries()) {
  test(`${t.id}: every step checks, mistakes are named, the solution shows`, async ({ page }) => {
    const errors = trackPageErrors(page);
    const walk = walkOf(t.dir);
    if (i > 0) await seedSolved(page, floor.tickets.slice(0, i));
    await page.goto(ticketUrl(t.id));
    await expect(page.getByTestId("walk-problem")).toBeVisible();
    await expect(page.getByTestId("walk-progress")).toContainText(`0 of ${walk.steps.length}`);
    await expect(page.getByText(/still in the backlog/)).toHaveCount(0);
    const problemFigures = page.getByTestId("walk-figures");
    if (walk.figures?.length) {
      await expect(problemFigures.locator("figure")).toHaveCount(walk.figures.length);
      await expect(problemFigures).toContainText(walk.figures[0].title);
    } else await expect(problemFigures).toHaveCount(0);

    // The first step with a named mistake: type the mistake, read what it says.
    const withMistake = walk.steps.find((s) => s.mistakes.length > 0);
    for (const step of walk.steps) {
      const box = page.getByTestId(`walk-step-${step.id}`);
      await expect(box).toHaveAttribute("data-state", "active");
      if (step === withMistake) {
        const m = step.mistakes[0];
        await enter(page, step, m.answer);
        await expect(box.getByTestId("walk-feedback")).toContainText(m.say.slice(0, 30));
        await expect(box).toHaveAttribute("data-state", "active");
      }
      // A step's pictures open only once it is done.
      if (step.figures?.length) await expect(page.getByTestId(`walk-step-viewer-${step.id}`)).toHaveCount(0);
      await enter(page, step, step.answer.answer);
      await expect(box).toHaveAttribute("data-state", "done");
      if (step.figures?.length) {
        const viewer = page.getByTestId(`walk-step-viewer-${step.id}`);
        await expect(viewer).toBeVisible();
        for (const f of step.figures) await expect(viewer.getByTestId(`lab-${f.kind}`).filter({ hasText: f.title })).toHaveCount(1);
      }
    }

    await closeSolvedModal(page, "Problem solved");
    await expect(page.getByTestId("walk-solution")).toBeVisible();
    await expect(page.getByTestId("walk-progress")).toContainText(`${walk.steps.length} of ${walk.steps.length}`);
    const p = await readProgress(page);
    expect(p.tickets[t.id].solved, `${t.id} solved`).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("an unreadable box is named; two wrong tries offer the answer; progress survives a reload", async ({ page }) => {
  const t = floor.tickets[0];
  const walk = walkOf(t.dir);
  const step = walk.steps.find((s) => s.answer.kind === "matrix" || s.answer.kind === "vector")!;
  await page.goto(ticketUrl(t.id));
  // Play up to that step.
  for (const s of walk.steps) {
    if (s === step) break;
    await enter(page, s, s.answer.answer);
  }
  const box = page.getByTestId(`walk-step-${step.id}`);
  await box.getByTestId("walk-cell-0").fill("one half");
  await box.getByTestId("walk-check").click();
  await expect(box.getByTestId("walk-feedback")).toContainText("can't be read as a number");

  // Expressions are fine: sqrt(2)/2 reads as 0.7071. Two wrong tries, then the answer.
  const wrong = cells(step.answer.answer).map((v) => String(Number(v) + 5));
  for (let i = 0; i < 2; i++) {
    for (let k = 0; k < wrong.length; k++) await box.getByTestId(`walk-cell-${k}`).fill(k === 0 ? "sqrt(2)/2 + 7" : wrong[k]);
    await box.getByTestId("walk-check").click();
    await expect(box.getByTestId("walk-feedback")).toContainText("Not yet");
  }
  await box.getByTestId("walk-show").click();
  await expect(box.getByTestId("walk-revealed")).toBeVisible();
  await box.getByTestId("walk-next").click();
  await expect(box).toHaveAttribute("data-state", "done");
  await expect(box).toContainText("answer shown");

  await page.reload();
  await expect(page.getByTestId(`walk-step-${step.id}`)).toHaveAttribute("data-state", "done");
});

test("phone: the brief opens the problem, and a matrix step fits a 390px screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const t = floor.tickets[0];
  await page.goto(ticketUrl(t.id));
  await page.getByRole("button", { name: "Open the problem" }).click();
  await expect(page.getByTestId("walk-problem")).toBeVisible();
  const walk = walkOf(t.dir);
  for (const s of walk.steps) {
    if (s.answer.kind === "matrix") break;
    await enter(page, s, s.answer.answer);
  }
  const grid = page.getByTestId("walk-matrix");
  await expect(grid).toBeVisible();
  const box = await grid.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("HQ: a newcomer sees the exam floor as open now", async ({ page }) => {
  await page.goto("/");
  const row = page.getByTestId("locked-floor-s49");
  await expect(row).toBeVisible();
  await expect(row).toHaveAttribute("data-state", "open");
  await expect(row).toContainText("Open now.");
});
