// The hands-on 2R arm (components/Arm2RExplorer.tsx) in the Jacobian walkthrough (s49-t13):
// it opens after the "singular" step, its numbers match lib/lab/arm2r.ts, the sliders,
// drag and elbow flip move it, and with reduced motion it jumps straight to the pose.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { load } from "js-yaml";
import { expect, test, type Page } from "@playwright/test";
import { sideFloor, ticketUrl, trackPageErrors } from "./helpers";

type Step = { id: string; answer: { kind: string; answer: number | number[] | number[][] } };
const floor = sideFloor("s49-exam-practice");
const t13 = floor.tickets.find((t) => t.id === "s49-t13")!;
const steps = (load(readFileSync(join(t13.dir, "walkthrough.yaml"), "utf-8")) as { steps: Step[] }).steps;

async function solveUpTo(page: Page, last: string) {
  for (const step of steps) {
    const box = page.getByTestId(`walk-step-${step.id}`);
    if (step.answer.kind === "choice") await box.getByTestId(`walk-choice-${step.answer.answer as number}`).click();
    else {
      const v = step.answer.answer;
      const typed = (Array.isArray(v) ? v.flat() : [v]).map(String);
      for (let k = 0; k < typed.length; k++) await box.getByTestId(`walk-cell-${k}`).fill(typed[k]);
    }
    await box.getByTestId("walk-check").click();
    await expect(box).toHaveAttribute("data-state", "done");
    if (step.id === last) return;
  }
}

async function open(page: Page, phone = false) {
  await page.goto(ticketUrl("s49-t13"));
  // On a phone the brief comes first.
  if (phone) await page.getByRole("button", { name: "Open the problem" }).click();
  await expect(page.getByTestId("walk-problem")).toBeVisible();
  // Not before the step is done: the figure shows J, which earlier steps ask for.
  await expect(page.getByTestId("explore2r")).toHaveCount(0);
  await solveUpTo(page, "singular");
  const fig = page.getByTestId("explore2r");
  await expect(fig).toBeVisible();
  return fig;
}

test("starts at the problem's pose with the walkthrough's numbers", async ({ page }) => {
  const errors = trackPageErrors(page);
  const fig = await open(page);
  await expect(fig).toHaveAttribute("data-q1", "30.0");
  await expect(fig).toHaveAttribute("data-q2", "60.0");
  await expect(page.getByTestId("explore2r-det")).toContainText("0.173");
  await expect(page.getByTestId("explore2r-readout")).toContainText("(0.433, 0.650) m");
  await expect(page.getByTestId("explore2r-readout")).toContainText("−0.650");
  expect(errors).toEqual([]);
});

test("the q2 slider straightens the arm into a singularity; q1 leaves det J alone", async ({ page }) => {
  const fig = await open(page);
  await page.getByTestId("explore2r-q1").fill("-120");
  await expect(fig).toHaveAttribute("data-q1", "-120.0", { timeout: 5000 });
  await expect(page.getByTestId("explore2r-det")).toContainText("0.173");
  await page.getByTestId("explore2r-q2").fill("0");
  await expect(fig).toHaveAttribute("data-cond", "singular", { timeout: 5000 });
  await expect(page.getByTestId("explore2r-note")).toContainText("Singular");
  // Keyboard: arrow keys turn the joint a degree at a time.
  const q2 = page.getByTestId("explore2r-q2");
  await q2.focus();
  for (let i = 0; i < 30; i++) await q2.press("ArrowRight");
  await expect(q2).toHaveValue("30");
  await expect(fig).toHaveAttribute("data-cond", "fine", { timeout: 5000 });
});

test("dragging moves the tip, and the elbow flips without moving it", async ({ page }) => {
  const fig = await open(page);
  const svg = page.getByTestId("explore2r-svg");
  await svg.scrollIntoViewIfNeeded();
  const box = (await svg.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.72, box.y + box.height * 0.6, { steps: 6 });
  await page.mouse.up();
  await expect(fig).not.toHaveAttribute("data-moving");
  await expect(fig).not.toHaveAttribute("data-q1", "30.0");
  const before = await page.getByTestId("explore2r-readout").locator("dd").first().textContent();
  await page.getByTestId("explore2r-flip").click();
  await expect.poll(async () => Number(await fig.getAttribute("data-q2")) < 0).toBe(true);
  await expect(page.getByTestId("explore2r-readout").locator("dd").first()).toHaveText(before!, { timeout: 5000 });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("jumps straight to the pose", async ({ page }) => {
    const fig = await open(page);
    await page.getByRole("button", { name: "Best elbow (q2 = 90°)" }).click();
    await expect(fig).toHaveAttribute("data-q2", "90.0", { timeout: 300 });
    await expect(page.getByTestId("explore2r-det")).toContainText("0.200");
  });
});

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("fits a 390px screen", async ({ page }) => {
    const fig = await open(page, true);
    const box = (await fig.boundingBox())!;
    expect(box.width).toBeLessThanOrEqual(390);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
