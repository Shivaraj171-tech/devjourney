import { expect, test } from "@playwright/test";
import { allSeasonTickets, seasonTickets, trackPageErrors } from "./helpers";

const tickets = seasonTickets();
const season2 = seasonTickets("s02-week-two");

test("HQ: every room is open; each floor suggests its first ticket and lists the rest as open backlog", async ({ page }) => {
  const errors = trackPageErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Learn robot arms from zero/ })).toBeVisible();

  const rooms = page.locator("[data-testid^=room-]");
  await expect(rooms).toHaveCount(allSeasonTickets().length);
  expect(tickets).toHaveLength(10);
  for (const [i, t] of season2.entries()) {
    await expect(page.getByTestId(`room-${t.id}`)).toHaveAttribute("data-state", i === 0 ? "open" : "later");
  }
  for (const [i, t] of tickets.entries()) {
    await expect(page.getByTestId(`room-${t.id}`)).toHaveAttribute("data-state", i === 0 ? "open" : "later");
  }
  // Nothing is locked: every room is a link, and no floor shows a padlock.
  await expect(page.locator('[data-testid^=room-][data-state="locked"]')).toHaveCount(0);
  await expect(page.getByTestId(`room-${tickets[0].id}`).locator("a")).toHaveCount(1);
  await expect(page.getByTestId(`room-${tickets[1].id}`).locator("a")).toHaveCount(1);
  await expect(page.getByTestId(`room-${season2[3].id}`).locator("a")).toHaveCount(1);
  await expect(page.locator('[data-testid^=floor-][data-state="locked"]')).toHaveCount(0);

  // First visit: onboarding modal and the (mostly greyed-out) app preview.
  await expect(page.getByTestId("onboarding")).toBeVisible();
  await expect(page.getByTestId("app-preview")).toBeAttached();
  await expect(page.getByText(/^0\/\d+ features shipped$/)).toBeAttached();

  await expect(page.getByTestId("continue")).toHaveAttribute("href", new RegExp(`/ticket/${tickets[0].id}/?$`));
  expect(errors).toEqual([]);
});

test("leaderboard renders and includes the player", async ({ page }) => {
  const errors = trackPageErrors(page);
  await page.goto("/leaderboard/");
  await expect(page.getByRole("heading", { name: /Office leaderboard/ })).toBeVisible();
  const board = page.getByTestId("leaderboard");
  // The player's row says "You" once (not "You (you)").
  await expect(board.locator("[data-you]")).toHaveText("You");
  await expect(board.locator("li")).not.toHaveCount(0);
  expect(errors).toEqual([]);
});

test("any ticket opens on a first visit, with nothing merged before it", async ({ page }) => {
  for (const id of [tickets[1].id, tickets[9].id, season2[1].id]) {
    await page.goto(`/ticket/${id}/`);
    await expect(page.getByTestId("run-tests")).toBeVisible();
    await expect(page.getByText(/still in the backlog/)).toHaveCount(0);
  }
});
