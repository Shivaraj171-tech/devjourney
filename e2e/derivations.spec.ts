// Write it out (/exam-room/derive/, components/Derivations.tsx): full derivations solved on
// paper, then self-marked against a mark scheme. Attempts are kept, so a question can be redone.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { load } from "js-yaml";
import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

type Sheet = { questions: { id: string; title: string; marks: number; rubric: { text: string; marks: number }[] }[] };
const sheet = load(readFileSync(join(__dirname, "..", "content", "assessment", "derivations", "manipulators.yaml"), "utf-8")) as Sheet;

test("content: the dynamics derivations are there and each mark scheme adds up", () => {
  const ids = sheet.questions.map((q) => q.id);
  for (const id of ["lagrange-rr", "lagrange-rp", "lagrange-pr", "newton-euler-rr"]) expect(ids).toContain(id);
  for (const q of sheet.questions) expect(q.rubric.reduce((s, r) => s + r.marks, 0), q.id).toBe(q.marks);
});

test("write it out: clock, model answer, self-mark, saved, and tried again", async ({ page }) => {
  const errors = trackPageErrors(page);
  await page.goto("/exam-room/");
  await page.getByTestId("derive-link").click();
  await expect(page).toHaveURL(/\/exam-room\/derive\/$/);
  const q = sheet.questions[0];
  await expect(page.getByTestId(`derive-pick-${q.id}`)).toContainText("not tried");
  // The model answer stays hidden until asked for.
  await expect(page.getByTestId("derive-rubric")).toHaveCount(0);
  await page.getByTestId("derive-start").click();
  await expect(page.getByTestId("derive-clock")).toContainText(`of ${Math.ceil(q.marks * 4.5)}:00`);
  await page.getByTestId("derive-reveal").click();
  await expect(page.getByTestId("derive-rubric")).toBeVisible();
  // Tick the first two lines of the scheme.
  await page.getByTestId("derive-line-0").check();
  await page.getByTestId("derive-line-1").check();
  const got = q.rubric[0].marks + q.rubric[1].marks;
  await expect(page.getByTestId("derive-save")).toHaveText(`Save my mark: ${got}/${q.marks}`);
  await page.getByTestId("derive-save").click();
  await expect(page.getByTestId("derive-result")).toContainText(`Saved: ${got}/${q.marks}`);
  // Remembered after a reload, and a second try starts from a blank page.
  await page.reload();
  await expect(page.getByTestId(`derive-pick-${q.id}`)).toContainText(`best ${got}/${q.marks}`);
  await page.getByTestId("derive-skip").click();
  for (let i = 0; i < q.rubric.length; i++) await page.getByTestId(`derive-line-${i}`).check();
  await page.getByTestId("derive-save").click();
  await expect(page.getByTestId("derive-question")).toContainText(`Tried 2 times: best ${q.marks}/${q.marks}, latest ${q.marks}/${q.marks}`);
  await page.getByTestId("derive-again").click();
  await expect(page.getByTestId("derive-rubric")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("write it out: a link can open one question, and it fits a 390px phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const q = sheet.questions[3];
  await page.goto(`/exam-room/derive/#${q.id}`);
  await expect(page.locator("#derive-q-title")).toHaveText(q.title);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
