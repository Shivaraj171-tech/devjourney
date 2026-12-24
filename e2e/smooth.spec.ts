// Nothing a learner did gets lost, and nothing leaves them stuck.
import { expect, test, type Page } from "@playwright/test";
import { fillRestoreCode, ticketUrl, trackPageErrors } from "./helpers";

async function startLevel1(page: Page) {
  await page.goto("/prototype/fk2r/");
  await page.getByTestId("proto-group-working").check({ force: true });
  await page.getByTestId("proto-start").click();
  await page.getByTestId("proto-tab-code").click();
}

type MonacoWindow = Window & { monaco?: { editor: { getModels(): { getValue(): string; setValue(v: string): void }[] } } };
const models = (page: Page) => page.evaluate(() => (window as MonacoWindow).monaco?.editor.getModels().map((m) => m.getValue()) ?? []);

async function typeCode(page: Page, code: string) {
  await page.locator(".monaco-editor .view-lines").first().click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type(code);
  await expect.poll(() => models(page)).toContain(code);
}

test("a ticket: fast typing never drops a letter", async ({ page }) => {
  await page.goto(ticketUrl("s45-t01"));
  await typeCode(page, `# ${"the quick brown fox jumps over the lazy dog ".repeat(4)}end`);
});

test("Level 1: the code survives a reload, a backup and a reset", async ({ page }) => {
  const errors = trackPageErrors(page);
  await startLevel1(page);
  await typeCode(page, `# ${"the quick brown fox ".repeat(8)}`);
  await typeCode(page, "# my own code\n");
  await page.reload();
  await expect.poll(() => models(page)).toContain("# my own code\n");

  await page.goto("/settings/");
  await page.getByTestId("backup-show-code").click();
  await expect(page.getByTestId("backup-code")).toHaveValue(/^DJB1\./);
  const code = await page.getByTestId("backup-code").inputValue();
  await page.getByTestId("reset-input").fill("RESET");
  await page.getByTestId("reset-button").click();
  await expect(page.getByTestId("reset-done")).toContainText("Progress reset");
  await page.goto("/prototype/fk2r/");
  await expect(page.getByTestId("proto-setup")).toBeVisible();

  await page.goto("/settings/");
  await fillRestoreCode(page, code);
  await page.getByTestId("restore-check").click();
  await page.getByTestId("restore-confirm").click();
  await expect(page.getByTestId("restore-done")).toContainText("Progress restored");
  await page.goto("/prototype/fk2r/");
  await expect.poll(() => models(page)).toContain("# my own code\n");
  expect(errors).toEqual([]);
});

test("Level 1 works with storage blocked", async ({ page }) => {
  const errors = trackPageErrors(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("denied", "SecurityError");
      },
    });
  });
  await startLevel1(page);
  await expect(page.getByTestId("proto-run")).toBeVisible();
  expect(errors).toEqual([]);
});

test.describe("a failed Python download", () => {
  test.use({ serviceWorkers: "block" });
  for (const [name, file] of [["wasm", /pyodide\.asm\.wasm/], ["library", /python_stdlib/]] as const) {
    test(`${name}: says so, and Try again works without a reload`, async ({ page }) => {
      let broken = true;
      await page.route(file, (route) => (broken ? route.abort() : route.continue()));
      await page.goto(ticketUrl("s45-t01"));
      const run = page.getByTestId("run-tests");
      await expect(run).toHaveText("Try loading Python again", { timeout: 30_000 });
      await expect(page.getByTestId("python-failed")).toBeVisible();
      broken = false;
      await run.click();
      await expect(run).toHaveText("Run tests", { timeout: 60_000 });
      await run.click();
      await expect(page.getByTestId("run-summary")).toBeVisible({ timeout: 30_000 });
    });
  }
});

test("Level 1: arrow keys move the depth choice", async ({ page }) => {
  await startLevel1(page);
  await page.getByTestId("proto-tab-explain").click();
  await page.getByTestId("proto-depth-maths").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("proto-depth-proof")).toHaveAttribute("aria-checked", "true");
  await expect(page.getByTestId("proto-depth-proof")).toBeFocused();
});

test("phone: the loading bar never covers Hints", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.route(/python_stdlib/, () => {}); // keep it loading
  await page.goto(ticketUrl("s45-t01"));
  const run = page.getByTestId("run-tests");
  await expect(run).toContainText("Loading Python", { timeout: 20_000 });
  const button = (await run.boundingBox())!;
  const hints = (await page.getByTestId("run-bar").getByRole("button", { name: /Hints/ }).boundingBox())!;
  const bar = (await page.getByRole("progressbar", { name: "Loading Python" }).boundingBox())!;
  expect(button.x + button.width).toBeLessThanOrEqual(hints.x);
  expect(hints.x + hints.width).toBeLessThanOrEqual(360);
  expect(bar.y + bar.height).toBeLessThanOrEqual(hints.y);
});

test("an unknown address offers a way back", async ({ page }) => {
  await page.goto("/404.html");
  await expect(page.getByTestId("not-found")).toBeVisible();
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page).toHaveURL(/\/$/);
});
