// Python for Robotics (content/seasons/s39-python-for-robotics): a short side floor that
// bridges into the Python the Robotics Lab and Manipulators code assumes (return values,
// lists and loops, zip and enumerate, comprehensions, angles, lambdas).
// Every ticket is played: code tickets (starter fails, solution passes, the Lab viewer
// draws it), the incident, the closing review; each quiz; the floor shows on the HQ.
import { expect, test, type Page } from "@playwright/test";
import {
  allSeasonTickets,
  bountyTickets,
  lessonHeadings,
  seasonTickets,
  seedSolved,
  sideFloor,
  ticketUrl,
  trackPageErrors,
  type TicketInfo,
} from "./helpers";
import { playTicket } from "./play";

const bridge = sideFloor("s39-python-for-robotics");
// Open from the first visit (season.yaml `opens: start`). One merged story ticket makes the
// HQ show the side floors as boards (a newcomer sees the short side-floor summary instead).
const opener = seasonTickets("s01-first-week").slice(0, 1);
const onChain = allSeasonTickets();

/** What each ticket's tests draw in the Lab viewer (starter and solution alike). */
const DRAWS: Record<string, { arm: number; chart: number }> = {
  "s39-t01": { arm: 1, chart: 0 },
  "s39-t02": { arm: 0, chart: 1 },
  "s39-t03": { arm: 0, chart: 2 },
  "s39-t04": { arm: 0, chart: 1 },
  "s39-t05": { arm: 2, chart: 0 },
};

test("content: 6 lesson tickets, s39-t01 to s39-t06, on their own side floor", () => {
  expect(bridge.tickets.map((t) => t.id)).toEqual(["s39-t01", "s39-t02", "s39-t03", "s39-t04", "s39-t05", "s39-t06"]);
  expect(bridge.requiresAny).toEqual([]);
  // Its last ticket is one way into the Robotics Lab and Manipulators M1 (the other: Season 1).
  expect(sideFloor("s40-robotics-lab").requiresAny).toContain("s39-t06");
  expect(sideFloor("s41-manipulators-m1").requiresAny).toContain("s39-t06");
  const ids = new Set(bridge.tickets.map((t) => t.id));
  expect(onChain.some((t) => ids.has(t.id))).toBe(false);
  expect(bountyTickets().some((t) => ids.has(t.id))).toBe(false);
  expect(new Set(bridge.tickets.map((t) => t.type))).toEqual(new Set(["bug", "incident", "feature", "review"]));
  for (const t of bridge.tickets) expect(t.questions.length).toBeGreaterThanOrEqual(3);
});

test("HQ: 'Python for Robotics' is on the home page with its 6 rooms, suggested in order, all open", async ({ page }) => {
  const errors = trackPageErrors(page);
  await seedSolved(page, opener);
  await page.goto("/");
  const floor = page.getByTestId("side-floor-s39");
  await expect(floor).toBeVisible();
  await expect(floor).toHaveAttribute("data-state", "open");
  await expect(floor.getByRole("heading").first()).toContainText("Python for Robotics");
  await expect(floor.locator("[data-testid^=lab-room-]")).toHaveCount(6);
  await expect(page.getByTestId("lab-room-s39-t01")).toHaveAttribute("data-state", "open");
  await expect(page.getByTestId("lab-room-s39-t02")).toHaveAttribute("data-state", "later");
  // The other side floors are still there.
  await expect(page.getByTestId("side-floor-s40")).toBeVisible();
  await expect(page.getByTestId("side-floor-s41")).toBeVisible();

  await seedSolved(page, [...opener, ...bridge.tickets]);
  await page.goto("/");
  await expect(floor).toContainText("6/6 merged");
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

for (const [i, t] of bridge.tickets.entries()) {
  test(`plays ${t.id} (${t.type}): lesson, ${t.type === "review" ? "flag the PR's bugs" : "starter fails, solution passes"}, quiz`, async ({ page }) => {
    const errors = trackPageErrors(page);
    await seedSolved(page, [...opener, ...bridge.tickets.slice(0, i)]);
    await page.goto(ticketUrl(t.id));
    await expect(page.getByText(/still in the backlog/)).toHaveCount(0);
    await expect(page.getByTestId("side-floor-chip")).toContainText("Python for Robotics");
    await checkLesson(page, t);
    await playTicket(page, t);
    if (DRAWS[t.id]) await expectDrawings(page, t.id);
    expect(errors).toEqual([]);
  });
}
