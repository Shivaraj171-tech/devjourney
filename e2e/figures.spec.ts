// Live figures in the Manipulators lessons, and the notes pages that collect them (/notes/).
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { load } from "js-yaml";
import { expect, test } from "@playwright/test";
import { seasonTickets, ticketUrl, trackPageErrors } from "./helpers";

const AXE = createRequire(__filename).resolve("axe-core/axe.min.js");
type Lesson = { steps: { id: string; figure?: string }[] };

test("a lesson shows its figure at the right step, and the slider changes the numbers", async ({ page }) => {
  const errors = trackPageErrors(page);
  const t = seasonTickets("s41-manipulators-m1")[3];
  const steps = (load(readFileSync(join(t.dir, "lesson.yaml"), "utf-8")) as Lesson).steps;
  const at = steps.findIndex((s) => s.figure === "gimbal-lock");
  await page.addInitScript(({ key, done }) => localStorage.setItem(key, JSON.stringify({ warmup: {}, warmupDone: true, done, notes: {} })), { key: `devjourney.lesson.${t.id}`, done: steps.slice(0, at).map((s) => s.id) });
  await page.goto(`${ticketUrl(t.id)}#lesson`);
  const fig = page.getByTestId(`lesson-step-${at}`).getByTestId("figure-gimbal-lock");
  await expect(fig.getByTestId("figure-reading")).toContainText("70° apart");
  await fig.getByTestId("figure-gimbal-lock-pitch").fill("90");
  await expect(fig.getByTestId("figure-reading")).toContainText("0° apart. Locked");
  expect(errors).toEqual([]);
});

test("Play runs to the end and stops, and moving a slider pauses it", async ({ page }) => {
  await page.goto("/notes/m2/");
  const fig = page.getByTestId("figure-dh-four-moves");
  await expect(fig).not.toHaveAttribute("data-playing", "true");
  await fig.getByTestId("figure-play").click();
  await expect(fig).toHaveAttribute("data-playing", "true");
  await fig.getByTestId("figure-dh-four-moves-m").fill("2");
  await expect(fig).not.toHaveAttribute("data-playing", "true");
  await expect(fig.getByTestId("figure-reading")).toContainText("Move 3 of 4");
  await fig.getByTestId("figure-play").click();
  await expect(fig.getByTestId("figure-reading")).toContainText("All four moves done");
  await expect(fig).not.toHaveAttribute("data-playing", "true");
});

test("notes print dark on white, with the long formulas wrapped, and the theme comes back", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/notes/m7/");
  // The page is in the static HTML, so wait until a slider answers: then the print listeners are on too.
  const fig = page.getByTestId("figure-damping-ratio");
  await expect(async () => {
    await fig.getByTestId("figure-damping-ratio-z").fill("1");
    await expect(fig.getByTestId("figure-reading")).toContainText("ζ = 1.0", { timeout: 500 });
    await fig.getByTestId("figure-damping-ratio-z").fill("2");
    await expect(fig.getByTestId("figure-reading")).toContainText("ζ = 2.0", { timeout: 500 });
  }).toPass();
  const lightness = () => page.evaluate(() => Number(/[\d.]+/.exec(getComputedStyle(document.querySelector("article h1")!).color)![0]));
  const onScreen = await lightness();
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await page.emulateMedia({ media: "print", colorScheme: "dark" });
  await expect.poll(lightness).toBeLessThan(onScreen / 2);
  expect(await page.locator("article pre").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).length)).toBe(0);
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await page.emulateMedia({ media: "screen", colorScheme: "dark" });
  await expect.poll(lightness).toBe(onScreen);
});

for (const scheme of ["dark", "light"] as const) {
  test(`every notes page on a 375px phone, ${scheme}: fits, no errors, accessible`, async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/robot-arms/");
    await page.getByTestId("road-notes").click();
    await expect(page.getByTestId("notes-list").locator("li")).toHaveCount(11);
    for (let m = 1; m <= 11; m++) {
      await page.goto(`/notes/m${m}/`);
      await expect(page.locator("figure").first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `m${m} overflow`).toBeLessThanOrEqual(0);
      await page.addScriptTag({ path: AXE });
      const bad = await page.evaluate(async () => {
        const axe = (window as unknown as { axe: { run: (n: Node, o: object) => Promise<{ violations: { id: string; nodes: { html: string }[] }[] }> } }).axe;
        return (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa"] })).violations.map((v) => `${v.id}: ${v.nodes[0].html.slice(0, 160)}`);
      });
      expect(bad, `m${m}`).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

test("a lesson and a notes page end with a link to report a mistake, with the page filled in", async ({ page }) => {
  for (const path of ["/ticket/s41-t01/#lesson", "/notes/m1/"]) {
    await page.goto(path);
    const href = await page.getByTestId("report-mistake").getAttribute("href");
    const url = new URL(href!);
    expect(url.pathname).toMatch(/\/issues\/new$/);
    expect(url.searchParams.get("page")).toBe(path.replace("#lesson", ""));
  }
});
