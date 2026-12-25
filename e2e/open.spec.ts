// Nothing is locked: a brand new visitor can open every part of every page, whatever they have
// (not) done before. tracks.spec.ts opens the last ticket of every floor the same way.
import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

test("a lesson's later steps open on request, before any check or warm-up is answered", async ({ page }) => {
  const errors = trackPageErrors(page);
  await page.goto("/ticket/s53-t01/#lesson");
  const later = page.locator("[data-testid^=lesson-later-]");
  await expect(later.first()).toBeVisible();
  for (let n = await later.count(); n > 0; n--) await later.last().getByRole("button", { name: /^Open/ }).click();
  await expect(later).toHaveCount(0);
  expect(await page.locator("[data-testid^=step-check-]").count()).toBeGreaterThan(2);
  expect(errors).toEqual([]);
});

test("an exam problem's later steps open on request, and any answer can be shown", async ({ page }) => {
  await page.goto("/ticket/s49-t01/");
  const later = page.locator('[data-testid^="walk-step-"][data-state="later"]');
  await expect(later.first()).toBeVisible();
  for (let n = await later.count(); n > 0; n--) await later.last().getByRole("button", { name: /^Open/ }).click();
  await expect(later).toHaveCount(0);
  const steps = page.locator('[data-testid^="walk-step-"][data-state="active"]');
  const total = await steps.count();
  expect(total).toBeGreaterThan(2);
  // The last step first: shown, done, and the others are still there to do.
  await steps.last().getByTestId("walk-show").click();
  await steps.last().getByTestId("walk-next").click();
  await expect(steps).toHaveCount(total - 1);
  await expect(page.getByTestId("walk-progress")).toContainText(`1 of ${total}`);
});

test("quiz, Recall, warm-up and skill lessons are open on the first visit", async ({ page }) => {
  await page.goto("/ticket/s48-t01/");
  await page.getByRole("tab", { name: "Quiz" }).click();
  await expect(page.getByTestId("question-0")).toBeVisible();

  await page.goto("/prototype/ik2r/");
  const start = page.getByTestId("proto-start");
  await page.getByTestId("proto-group-working").check({ force: true });
  await start.click();
  await page.getByTestId("proto-tab-recall").click();
  await expect(page.locator('[data-testid^="proto-recall-"]').first()).toBeVisible();
  await expect(page.getByText(/Recall opens/)).toHaveCount(0);

  await page.goto("/skills/");
  await page.getByRole("button", { name: "Read the lesson" }).last().click();
  await expect(page.getByRole("button", { name: "Hide lesson" })).toBeVisible();

  await page.goto("/");
  await page.getByTestId("onboarding").getByRole("button", { name: /Let's go/ }).click();
  await page.getByTestId("warmup-fold").locator("summary").first().click();
  await expect(page.getByTestId("warmup-item")).toBeVisible();
});

test("the final skills check can be taken straight away", async ({ page }) => {
  await page.goto("/skills-check/");
  await page.getByTestId("skills-final-now").click();
  for (let n = 0; n < 12; n++) {
    await page.getByTestId("skills-choice").first().click();
    await page.getByTestId("skills-next").click();
  }
  await expect(page.getByTestId("skills-comparison")).toHaveText(/^Final \d+\/12$/);
  await expect(page.getByTestId("skills-review")).toBeVisible();
});
