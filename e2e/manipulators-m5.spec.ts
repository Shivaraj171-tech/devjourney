// Manipulators · Module 5 (content/seasons/s45-manipulators-m5): trajectories, a deep side
// floor after Module 4 (season.yaml `requires: s44-t10`). Every ticket is played: starter
// fails, solution passes, the 3D arm and the charts render, the quiz; the concept check is a
// read ticket; the straight line fits a 390px phone. Replays start on their last frame
// (reduced motion): nothing here waits on real time.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import {
  answerQuiz,
  openQuizTab,
  readProgress,
  runTests,
  seasonTickets,
  seedSolved,
  setEditorFile,
  sideFloor,
  solutionFile,
  ticketUrl,
  trackPageErrors,
  waitForPython,
  lessonHeadings,
} from "./helpers";
import { closeSolvedModal } from "./play";

const m1 = sideFloor("s41-manipulators-m1");
const m2 = sideFloor("s42-manipulators-m2");
const m3 = sideFloor("s43-manipulators-m3");
const m4 = sideFloor("s44-manipulators-m4");
const m5 = sideFloor("s45-manipulators-m5");
const season1 = seasonTickets("s01-first-week");
const before = [...season1, ...m1.tickets, ...m2.tickets, ...m3.tickets, ...m4.tickets];
const codeTickets = m5.tickets.filter((t) => t.type !== "read");
const check = m5.tickets.find((t) => t.type === "read")!;
const line = m5.tickets.find((t) => t.id === "s45-t07")!;

const SHOTS = process.env.M5_SCREENSHOT_DIR ?? "test-results/e2e";
mkdirSync(SHOTS, { recursive: true });

/** Per ticket: triads in the 3D view and its arrows on the last frame (solution). */
const VIEWS: Record<string, { triads: number; arrows: number }> = {
  "s45-t01": { triads: 4, arrows: 1 },
  "s45-t02": { triads: 4, arrows: 1 },
  "s45-t03": { triads: 4, arrows: 0 },
  "s45-t04": { triads: 4, arrows: 0 },
  "s45-t05": { triads: 4, arrows: 0 },
  "s45-t06": { triads: 4, arrows: 0 },
  "s45-t07": { triads: 7, arrows: 0 },
  "s45-t08": { triads: 4, arrows: 0 },
  "s45-t09": { triads: 7, arrows: 0 },
};

async function expectArmAndChart(page: Page, id: string, solved: boolean) {
  const viewer = page.getByTestId("lab-viewer");
  await expect(viewer).toBeVisible();
  await expect(viewer.getByTestId("lab-3d")).toHaveCount(1);
  await expect(viewer.getByTestId("lab-chart")).toHaveCount(1);
  await expect(viewer.getByTestId("lab-3d-summary")).toContainText(/Frame \d+ of \d+/);
  const canvas = viewer.getByTestId("lab-3d-canvas");
  await expect(canvas).toHaveAttribute("data-triads", String(VIEWS[id].triads));
  if (!solved) return;
  await expect(canvas).toHaveAttribute("data-arrows", String(VIEWS[id].arrows));
  // Every move in the module ends on its target.
  await expect(viewer.getByTestId("lab-3d-summary")).toContainText("0.000 away");
}

test("content: 9 lesson tickets and a concept check, a side floor opened by Module 4's last ticket", () => {
  expect(m5.requires).toBe("s44-t10");
  expect(m5.requires).toBe(m4.tickets.at(-1)!.id);
  expect(m5.tickets).toHaveLength(10);
  expect(check.id).toBe("s45-t10");
  for (const t of m5.tickets) expect(t.questions.length).toBeGreaterThanOrEqual(3);
});

test("HQ: 'Manipulators · M5' is open from the first visit; its first room is the suggested one", async ({ page }) => {
  const errors = trackPageErrors(page);
  // One story ticket merged, nothing in robotics: the module is open anyway (nothing is locked).
  await seedSolved(page, season1.slice(0, 1));
  await page.goto("/");
  const floor = page.getByTestId("side-floor-s45");
  await expect(floor).toHaveAttribute("data-state", "open");
  await expect(floor.getByRole("heading").first()).toContainText("Manipulators · M5");
  await expect(floor).toContainText("0/10 merged");
  await expect(floor.locator("[data-testid^=lab-room-]")).toHaveCount(10);
  await expect(page.getByTestId("lab-room-s45-t01")).toHaveAttribute("data-state", "open");
  await expect(page.getByTestId("lab-room-s45-t02")).toHaveAttribute("data-state", "later");
  await expect(page.getByTestId("lab-room-s45-t02").locator("a")).toHaveCount(1);
  await page.goto(ticketUrl("s45-t02"));
  await expect(page.getByText(/still in the backlog/)).toHaveCount(0);

  // Further along the suggested order, the same floor as before.
  await seedSolved(page, before);
  await page.goto("/");
  await floor.getByRole("button", { name: /Manipulators · M5/ }).click();
  await expect(floor).toHaveAttribute("data-expanded", "true");
  await expect(floor).toContainText("Module 5 of 8: Trajectories.");
  await floor.screenshot({ path: join(SHOTS, "m5-hq-floor.png") });
  expect(errors).toEqual([]);
});

for (const [i, t] of codeTickets.entries()) {
  test(`plays ${t.id}: deep lesson, starter fails, solution passes, the move in 3D, quiz`, async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await seedSolved(page, [...before, ...m5.tickets.slice(0, i)]);
    await page.goto(ticketUrl(t.id));
    await expect(page.getByText(/still in the backlog/)).toHaveCount(0);
    await expect(page.getByTestId("side-floor-chip")).toContainText("Manipulators · M5");
    await page.getByTestId("lesson-toggle").click();
    const lesson = page.locator("#ticket-lesson");
    await expect(page.getByTestId("lesson-toggle")).toContainText("Deep lesson");
    // A step-by-step lesson (lesson.yaml) shows concept.md's sections under "Read it as one page".
    if (await page.getByTestId("lesson-one-page").count()) await page.getByTestId("lesson-one-page").click();
    const headings = lessonHeadings(t);
    expect(headings.length).toBeGreaterThanOrEqual(5);
    for (const section of headings) await expect(lesson.getByText(section, { exact: false }).first()).toBeVisible();
    await waitForPython(page);

    await runTests(page);
    await expect(page.getByTestId("run-error")).toHaveCount(0);
    await expect(page.getByTestId("run-summary")).not.toContainText("All checks passed");
    await expectArmAndChart(page, t.id, false);

    for (const path of t.filesEditable) await setEditorFile(page, t.id, path, solutionFile(t, path));
    await runTests(page);
    await expect(page.getByTestId("run-summary")).toContainText("All checks passed");
    await closeSolvedModal(page, t.type === "incident" ? "Incident resolved" : "PR merged");
    await expectArmAndChart(page, t.id, true);
    await page.setViewportSize({ width: 1440, height: 1800 });
    await page.getByTestId("lab-viewer").screenshot({ path: join(SHOTS, `m5-${t.id}.png`) });
    await page.setViewportSize({ width: 1440, height: 900 });

    await openQuizTab(page);
    await answerQuiz(page, t.questions);
    await expect(page.getByTestId("quiz-done")).toContainText(`${t.questions.length}/${t.questions.length}`);
    expect((await readProgress(page)).tickets[t.id].solved).toBe(true);
    expect(errors).toEqual([]);
  });
}

test(`plays ${check.id}: the module concept check (a read ticket with practice formats)`, async ({ page }) => {
  const errors = trackPageErrors(page);
  await seedSolved(page, [...before, ...codeTickets]);
  await page.goto(ticketUrl(check.id));
  await expect(page.getByText(/still in the backlog/)).toHaveCount(0);
  await expect(page.getByTestId("run-tests")).toHaveCount(0);
  await openQuizTab(page);
  await answerQuiz(page, check.questions);
  await closeSolvedModal(page, "Ticket closed");
  await expect(page.getByTestId("quiz-done")).toContainText(`${check.questions.length}/${check.questions.length}`);
  expect((await readProgress(page)).tickets[check.id].solved).toBe(true);
  await page.goto("/");
  await expect(page.getByTestId("side-floor-s45")).toContainText("10/10 merged");
  expect(errors).toEqual([]);
});

test("390px phone: the straight line in 3D and its chart fit, no sideways scrolling", async ({ page }) => {
  const errors = trackPageErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seedSolved(page, [...before, ...m5.tickets.slice(0, 6)]);
  await page.goto(ticketUrl(line.id));
  await waitForPython(page);
  for (const path of line.filesEditable) await setEditorFile(page, line.id, path, solutionFile(line, path));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByTestId("run-tests").click();
  await closeSolvedModal(page, "PR merged");
  const viewer = page.getByTestId("lab-viewer");
  await expect(viewer).toBeVisible({ timeout: 30_000 });
  const canvas = viewer.getByTestId("lab-3d-canvas");
  await canvas.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  for (const el of [viewer, canvas, viewer.getByTestId("lab-chart")]) {
    const box = await el.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  }
  await expect(viewer.getByTestId("lab-3d-summary")).toContainText("0.000 away");
  await viewer.screenshot({ path: join(SHOTS, "m5-t07-line-390.png") });
  expect(errors).toEqual([]);
});
