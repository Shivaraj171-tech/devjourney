// Robot Python Basics (content/seasons/s38-robot-python-basics): the first Python ideas
// (strings, numbers, if, loops, lists, dicts, None, shared lists) on Grabby, the packing
// arm, for learners who start on the robotics track. Every ticket is played: lesson,
// starter fails, solution passes, quiz. On the robotics track it comes first, before
// Python for Robotics.
import { expect, test, type Page } from "@playwright/test";
import { allSeasonTickets, bountyTickets, lessonHeadings, seasonTickets, seedSolved, sideFloor, ticketUrl, trackPageErrors, type TicketInfo } from "./helpers";
import { playTicket } from "./play";

const basics = sideFloor("s38-robot-python-basics");
// One merged story ticket makes the HQ show the side floors as boards.
const opener = seasonTickets("s01-first-week").slice(0, 1);

test("content: 8 lesson tickets, s38-t01 to s38-t08, on their own side floor that gates nothing", () => {
  expect(basics.tickets.map((t) => t.id)).toEqual(["s38-t01", "s38-t02", "s38-t03", "s38-t04", "s38-t05", "s38-t06", "s38-t07", "s38-t08"]);
  expect(basics.requiresAny).toEqual([]);
  const ids = new Set(basics.tickets.map((t) => t.id));
  expect(allSeasonTickets().some((t) => ids.has(t.id))).toBe(false);
  expect(bountyTickets().some((t) => ids.has(t.id))).toBe(false);
  for (const t of basics.tickets) expect(t.questions.length).toBeGreaterThanOrEqual(3);
});

test("HQ: 'Robot Python Basics' is on the home page with its 8 rooms, opening one after another", async ({ page }) => {
  const errors = trackPageErrors(page);
  await seedSolved(page, opener);
  await page.goto("/");
  const floor = page.getByTestId("side-floor-s38");
  await expect(floor).toBeVisible();
  await expect(floor).toHaveAttribute("data-state", "open");
  await expect(floor.getByRole("heading").first()).toContainText("Robot Python Basics");
  await expect(floor.locator("[data-testid^=lab-room-]")).toHaveCount(8);
  await expect(page.getByTestId("lab-room-s38-t01")).toHaveAttribute("data-state", "open");
  await expect(page.getByTestId("lab-room-s38-t02")).toHaveAttribute("data-state", "locked");
  expect(errors).toEqual([]);
});

async function checkLesson(page: Page, t: TicketInfo) {
  const toggle = page.getByTestId("lesson-toggle");
  if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
  const lesson = page.locator("#ticket-lesson");
  if (await page.getByTestId("lesson-one-page").count()) await page.getByTestId("lesson-one-page").click();
  for (const heading of lessonHeadings(t)) await expect(lesson.getByText(heading, { exact: false }).first()).toBeVisible();
}

for (const [i, t] of basics.tickets.entries()) {
  test(`plays ${t.id} (${t.type}): lesson, starter fails, solution passes, quiz`, async ({ page }) => {
    const errors = trackPageErrors(page);
    await seedSolved(page, [...opener, ...basics.tickets.slice(0, i)]);
    await page.goto(ticketUrl(t.id));
    await expect(page.getByText(/still in the backlog/)).toHaveCount(0);
    await expect(page.getByTestId("side-floor-chip")).toContainText("Robot Python Basics");
    await checkLesson(page, t);
    await playTicket(page, t);
    expect(errors).toEqual([]);
  });
}
