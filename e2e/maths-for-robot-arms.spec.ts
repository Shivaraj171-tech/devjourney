// Maths for robot arms (content/seasons/s38-maths-for-robot-arms): the floor before
// Manipulators Module 1. Every ticket is played: the starter fails, the solution passes, the
// Lab viewer draws it, and the quiz can be answered.
import { expect, test, type Page } from "@playwright/test";
import {
  lessonHeadings,
  seasonTickets,
  seedSolved,
  sideFloor,
  ticketUrl,
  trackPageErrors,
  type TicketInfo,
} from "./helpers";
import { playTicket } from "./play";

const maths = sideFloor("s38-maths-for-robot-arms");
// Open from the first visit (season.yaml `opens: start`). One merged story ticket makes the
// HQ show the side floors as boards (a newcomer sees the short side-floor summary instead).
const opener = seasonTickets("s01-first-week").slice(0, 1);

/** What each ticket's tests draw in the Lab viewer (starter and solution alike). */
const DRAWS: Record<string, { arm: number; chart: number; points: number }> = {
  "s38-t01": { arm: 1, chart: 0, points: 0 },
  "s38-t02": { arm: 0, chart: 0, points: 1 },
  "s38-t03": { arm: 0, chart: 0, points: 1 },
  "s38-t04": { arm: 0, chart: 1, points: 0 },
  "s38-t05": { arm: 0, chart: 0, points: 1 },
  "s38-t06": { arm: 0, chart: 1, points: 0 },
  "s38-t07": { arm: 0, chart: 1, points: 0 },
  "s38-t08": { arm: 0, chart: 1, points: 0 },
};

test("HQ: 'Maths for robot arms' is on the home page with its 8 rooms, all open", async ({ page }) => {
  const errors = trackPageErrors(page);
  await seedSolved(page, opener);
  await page.goto("/");
  const floor = page.getByTestId("side-floor-s38");
  await expect(floor).toHaveAttribute("data-state", "open");
  await expect(floor.getByRole("heading").first()).toContainText("Maths for robot arms");
  await expect(floor.locator("[data-testid^=lab-room-]")).toHaveCount(8);
  await expect(page.getByTestId("lab-room-s38-t01")).toHaveAttribute("data-state", "open");
  expect(errors).toEqual([]);
});

async function checkLesson(page: Page, t: TicketInfo) {
  const toggle = page.getByTestId("lesson-toggle");
  await expect(toggle).toContainText("2-min lesson");
  if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
  const lesson = page.locator("#ticket-lesson");
  // A step-by-step lesson (lesson.yaml) shows concept.md's sections under "Read it as one page".
  if (await page.getByTestId("lesson-one-page").count()) await page.getByTestId("lesson-one-page").click();
  for (const heading of lessonHeadings(t)) await expect(lesson.getByText(heading, { exact: false }).first()).toBeVisible();
}

async function expectDrawings(page: Page, id: string) {
  const viewer = page.getByTestId("lab-viewer");
  await expect(viewer).toBeVisible();
  for (const [kind, count] of Object.entries(DRAWS[id])) await expect(viewer.getByTestId(`lab-${kind}`)).toHaveCount(count);
}

for (const [i, t] of maths.tickets.entries()) {
  test(`plays ${t.id}: lesson, starter fails, solution passes, quiz`, async ({ page }) => {
    const errors = trackPageErrors(page);
    await seedSolved(page, [...opener, ...maths.tickets.slice(0, i)]);
    await page.goto(ticketUrl(t.id));
    await expect(page.getByText(/still in the backlog/)).toHaveCount(0);
    await expect(page.getByTestId("side-floor-chip")).toContainText("Maths for robot arms");
    await checkLesson(page, t);
    await playTicket(page, t);
    await expectDrawings(page, t.id);
    expect(errors).toEqual([]);
  });
}
