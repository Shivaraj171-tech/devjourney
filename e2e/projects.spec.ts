// Write-it-yourself projects (/build/) and the playground (/playground/): an empty file, step by step
// to green, with the learner's code kept, and a free program with prints, drawings and errors.
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { load } from "js-yaml";
import { expect, test, type Page } from "@playwright/test";
import { trackPageErrors } from "./helpers";

const AXE = createRequire(__filename).resolve("axe-core/axe.min.js");
const DIR = join(__dirname, "..", "content", "projects");
const projects = readdirSync(DIR).map((id) => {
  const p = load(readFileSync(join(DIR, id, "project.yaml"), "utf-8")) as { title: string; file: string; steps: unknown[]; hints: string[] };
  return { ...p, id, solution: readFileSync(join(DIR, id, "solution", p.file), "utf-8") };
});

/** Save code for a project (or the playground) as if the learner had typed it, then open the page. */
async function openWith(page: Page, path: string, key: string, value: string) {
  await page.goto("/build/");
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, value]);
  await page.goto(path);
}

test("every project can be finished in the browser", async ({ page }) => {
  test.setTimeout(300_000);
  const errors = trackPageErrors(page);
  for (const p of projects) {
    await openWith(page, `/build/${p.id}/`, `devjourney.project.${p.id}`, JSON.stringify({ code: p.solution, solved: false, hints: 0 }));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.title);
    await page.getByTestId("project-check").click({ timeout: 60_000 });
    await expect(page.getByTestId("run-summary"), p.id).toContainText("Every check passes", { timeout: 30_000 });
    await expect(page.getByTestId("project-steps").locator("[data-done]")).toHaveCount(p.steps.length);
    await expect(page.getByTestId("project-next")).toBeVisible();
  }
  await page.goto("/build/");
  await expect(page.getByTestId("projects").getByText("Done.")).toHaveCount(projects.length);
  expect(errors).toEqual([]);
});

test("type from an empty file: one step goes green, the code is kept, hints open one by one", async ({ page }) => {
  await page.goto("/build/logbook/");
  await page.getByTestId("project-check").click({ timeout: 60_000 });
  await expect(page.getByTestId("run-summary")).toContainText("0 of 5 checks passing");
  await expect(page.getByTestId("project-results")).toContainText("Not written yet: picked");

  await page.getByTestId("project-editor").locator(".monaco-editor").first().click();
  await page.keyboard.press("ControlOrMeta+End");
  await page.keyboard.type('def picked(log): return sum(p["ok"] for p in log)');
  await page.getByTestId("project-check").click();
  await expect(page.getByTestId("run-summary")).toContainText("1 of 5 checks passing");
  await expect(page.getByTestId("project-steps").locator("[data-done]")).toHaveCount(1);

  await expect(page.getByTestId("project-solution")).toHaveCount(0);
  for (let i = 1; i <= 3; i++) {
    await page.getByTestId("project-hint").click();
    await expect(page.getByTestId("project-hints").locator("li")).toHaveCount(i);
  }
  await expect(page.getByTestId("project-solution")).toBeVisible();

  await page.reload();
  await expect(page.getByTestId("project-editor")).toContainText("def picked");
  await expect(page.getByTestId("project-hints").locator("li")).toHaveCount(3);

  // Emptying the file asks first.
  await page.getByTestId("project-reset").click();
  await expect(page.getByTestId("project-editor")).toContainText("def picked");
  await page.getByTestId("project-reset").click();
  await expect(page.getByTestId("project-editor")).not.toContainText("def picked");
});

test("playground: runs, draws, explains an error, survives an endless loop, and never drops your program unasked", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByTestId("playground-run").click({ timeout: 60_000 });
  await expect(page.getByTestId("lab-arm")).toBeVisible();
  await page.getByTestId("example-circle").click(); // an untouched example: no question
  await page.getByTestId("playground-run").click();
  await expect(page.getByTestId("program-output")).toContainText("first pose:");

  await openWith(page, "/playground/", "devjourney.playground.code", "print('hi')\nx = [1]\nprint(x[3])\n");
  await page.getByTestId("playground-run").click({ timeout: 60_000 });
  await expect(page.getByTestId("program-error")).toContainText("Line 3");
  await expect(page.getByTestId("program-output")).toContainText("hi");
  await page.getByTestId("example-wave").click();
  await expect(page.getByTestId("example-confirm")).toBeVisible();
  await page.getByRole("button", { name: "Keep mine" }).click();
  await expect(page.getByTestId("playground-editor")).toContainText("x[3]");

  await openWith(page, "/playground/", "devjourney.playground.code", "while True:\n    pass\n");
  await page.getByTestId("playground-run").click({ timeout: 60_000 });
  await expect(page.getByTestId("program-output")).toContainText("loop that never ends", { timeout: 20_000 });
  await expect(page.getByTestId("playground-run")).toBeEnabled({ timeout: 60_000 });
});

test("the robot arms road links each module to its project", async ({ page }) => {
  await page.goto("/robot-arms/");
  for (let m = 1; m <= 9; m++) await expect(page.getByTestId(`stop-m${m}-project`).first()).toBeVisible();
  await page.getByTestId("stop-m4-project").getByRole("link").click();
  await expect(page).toHaveURL(/\/build\/reach-anything\/?$/);
});

for (const scheme of ["dark", "light"] as const) {
  test(`360px phone, ${scheme}: no sideways scrolling, no axe violations`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    const whole = projects.find((p) => p.id === "whole-job")!;
    await openWith(page, "/build/whole-job/", "devjourney.project.whole-job", JSON.stringify({ code: whole.solution, solved: false, hints: 3 }));
    for (const path of ["/build/", "/playground/", "/build/whole-job/"]) {
      await page.goto(path);
      if (path !== "/build/") {
        await page.getByTestId(path === "/playground/" ? "playground-run" : "project-check").click({ timeout: 60_000 });
        await expect(page.getByTestId("lab-arm")).toBeVisible({ timeout: 30_000 });
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(360);
      await page.addScriptTag({ path: AXE });
      const found = await page.evaluate(async () => {
        // @ts-expect-error axe is injected above
        const r = await window.axe.run(document);
        return r.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
      });
      expect(found, path).toEqual([]);
    }
  });
}
