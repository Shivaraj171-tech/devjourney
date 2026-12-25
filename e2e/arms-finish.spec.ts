// The end of the robot arms road: exam, two projects, certificate, and the arm skills and XP.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { load } from "js-yaml";
import { expect, test, type Page } from "@playwright/test";
import { PROGRESS_KEY, trackPageErrors } from "./helpers";

const AXE = createRequire(__filename).resolve("axe-core/axe.min.js");
const exam = load(readFileSync(join(__dirname, "../content/assessment/arms-exam.yaml"), "utf-8")) as { pass: number; items: { id: string; stop: string; answer: number; choices: string[] }[] };

async function answer(page: Page, wrong: number) {
  for (const [n, q] of exam.items.entries()) {
    const pick = n < wrong ? (q.answer + 1) % q.choices.length : q.answer;
    await page.getByTestId(`exam-${q.id}`).locator(`input[value="${pick}"]`).check();
  }
  await page.getByTestId("exam-hand-in").click();
}

test("fail, look at the named module, pass, and a worse try doesn't take it away", async ({ page }) => {
  const errors = trackPageErrors(page);
  await page.goto("/robot-arms/");
  await page.getByTestId("road-finish").click();
  await expect(page.getByTestId("exam-hand-in")).toBeDisabled();
  await answer(page, exam.items.length - exam.pass + 1);
  await expect(page.getByTestId("exam-result")).toContainText(`${exam.pass - 1} of ${exam.items.length}. You need ${exam.pass}.`);
  await expect(page.getByTestId("exam-result").getByRole("link").first()).toHaveAttribute("href", /\/notes\/m1\/$/);
  await expect(page.getByText("Right", { exact: true })).toHaveCount(0); // no answers given away
  await page.getByTestId("exam-again").click();
  await answer(page, 0);
  await expect(page.getByTestId("exam-result")).toContainText("Passed.");
  await expect(page.getByText("Right", { exact: true })).toHaveCount(exam.items.length);
  await page.getByTestId("exam-again").click();
  await answer(page, exam.items.length);
  await expect(page.getByTestId("finish-parts").locator("[data-done]")).toHaveCount(1);
  await expect(page.getByTestId("arms-certificate")).toHaveCount(0); // the projects are still open
  await page.reload();
  await expect(page.getByTestId("finish-parts")).toContainText(`Your best so far is ${exam.items.length}.`);
  expect(errors).toEqual([]);
});

test("a finished project counts for XP and the certificate", async ({ page }) => {
  await page.goto("/build/");
  const solution = readFileSync(join(__dirname, "../content/projects/past-the-posts/solution/way.py"), "utf-8");
  await page.evaluate(
    ([key, code]) => {
      localStorage.setItem("devjourney.project.past-the-posts", JSON.stringify({ code, solved: false, hints: 0 }));
      localStorage.setItem(key, JSON.stringify({ version: 1, playerName: "Asha", startedAt: "2026-01-01T00:00:00.000Z", activeDays: [], tickets: {}, arms: { exam: { score: 21, total: 26, takenAt: "2026-01-02T00:00:00.000Z" }, projects: { "whole-job": "2026-01-03T00:00:00.000Z" } } }));
    },
    [PROGRESS_KEY, solution],
  );
  await page.goto("/build/past-the-posts/");
  await page.getByTestId("project-check").click({ timeout: 60_000 });
  await expect(page.getByTestId("run-summary")).toContainText("Every check passes", { timeout: 60_000 });
  await expect(page.getByTestId("xp-total")).toContainText("400");
  await page.goto("/robot-arms/finish/");
  await expect(page.getByTestId("arms-certificate")).toContainText("Asha");
  await expect(page.getByTestId("arms-certificate")).toContainText("21 of 26");
  await page.goto("/skills/");
  await expect(page.getByTestId("skill-tree-arms").locator("section")).toHaveCount(15);
});

for (const scheme of ["dark", "light"] as const) {
  test(`375px phone, ${scheme}: fits, and no axe violations`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await page.goto("/build/");
    await page.evaluate((key) => localStorage.setItem(key, JSON.stringify({ version: 1, playerName: "You", startedAt: "2026-01-01T00:00:00.000Z", activeDays: [], tickets: {}, arms: { exam: { score: 21, total: 26, takenAt: "2026-01-02T00:00:00.000Z" }, projects: { "whole-job": "2026-01-03T00:00:00.000Z", "past-the-posts": "2026-01-04T00:00:00.000Z" } } })), PROGRESS_KEY);
    for (const path of ["/robot-arms/finish/", "/skills/"]) {
      await page.goto(path);
      if (path.includes("finish")) await answer(page, 3);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(375);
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
