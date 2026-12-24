// Phase 0 prototype (/prototype/fk2r/): a tester walks Touch, Predict, Explain and Code,
// gets every check green, opens Recall early with ?tester=1, and the results code
// they copy reads back on /prototype/results/.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { trackPageErrors } from "./helpers";

const SOLUTION = readFileSync(join(process.cwd(), "content/prototypes/fk2r/solution/grabby/arm.py"), "utf-8");

type MonacoWindow = Window & { monaco?: { editor: { getModels(): { uri: { path: string }; setValue(v: string): void }[] } } };

async function setCode(page: Page, path: string, code: string) {
  await page.waitForFunction((p) => !!(window as MonacoWindow).monaco?.editor.getModels().some((m) => m.uri.path === p), path, { timeout: 30_000 });
  await page.evaluate(({ p, c }) => (window as MonacoWindow).monaco!.editor.getModels().find((m) => m.uri.path === p)!.setValue(c), { p: path, c: code });
}

async function slide(page: Page, idx: 1 | 2, degrees: number) {
  await page.getByTestId(`explore2r-q${idx}`).fill(String(degrees));
}

test("a tester goes through all five steps and the results code reads back", async ({ page }) => {
  test.setTimeout(150_000);
  const errors = trackPageErrors(page);
  await page.goto("/prototype/fk2r/?order=touch&tester=1");
  await page.getByTestId("proto-nick").fill("Kiwi");
  await page.getByTestId("proto-group-school").check({ force: true });
  await page.getByTestId("proto-start").click();
  const lesson = page.getByTestId("proto-lesson");
  await expect(lesson).toHaveAttribute("data-order", "touch");
  await expect(lesson).toHaveAttribute("data-step", "touch");

  // Touch: position only (no Jacobian), and both goals register.
  await expect(page.getByTestId("explore2r-ellipse")).toHaveCount(0);
  await slide(page, 1, 90);
  await slide(page, 2, 0);
  await expect(page.getByTestId("proto-goal-up")).toHaveAttribute("data-reached", "");
  await slide(page, 1, 0);
  await slide(page, 2, 90);
  await expect(page.getByTestId("proto-goal-ell")).toHaveAttribute("data-reached", "");

  // Predict: one right, one wrong, one right; the arm moves to each pose.
  await page.getByTestId("proto-next").click();
  await page.getByTestId("proto-predict-p1-0").click();
  await page.getByTestId("proto-predict-p2-0").click();
  await expect(page.getByTestId("proto-predict-p2")).toContainText("Not quite");
  await page.getByTestId("proto-predict-p3-2").click();
  await expect(page.getByTestId("explore2r-tip")).toContainText("(−0.400, 0.500)");

  // Explain: the school default is the idea; switch to the maths, open the primer.
  await page.getByTestId("proto-next").click();
  await expect(page.getByTestId("proto-depth-idea")).toHaveAttribute("aria-checked", "true");
  await page.getByTestId("proto-depth-maths").click();
  await expect(page.getByTestId("proto-explain-body")).toContainText("math.radians");
  // The maths explainer fills the formula in with the arm's live numbers.
  const explainer = page.getByTestId("fk-explainer");
  await expect(explainer).toBeVisible();
  await explainer.getByTestId("fk-explainer-q1").fill("30");
  await explainer.getByTestId("fk-explainer-q2").fill("60");
  await explainer.getByTestId("fk-explainer-step-3").click();
  await expect(explainer.getByTestId("fk-explainer-formula")).toContainText("= 0.433");
  await expect(explainer.getByTestId("fk-explainer-formula")).toContainText("= 0.650");
  await page.getByTestId("proto-primer").click();

  // Code: the school default is "change a number". The starter fails, the fix passes.
  await page.getByTestId("proto-next").click();
  await expect(page.getByTestId("proto-task-change")).toHaveAttribute("aria-checked", "true");
  const run = page.getByTestId("proto-run");
  await expect(run).toBeEnabled({ timeout: 60_000 });
  await run.click();
  await expect(page.getByTestId("run-summary")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("run-summary")).not.toContainText("All");
  await setCode(page, "/proto/change/grabby/arm.py", SOLUTION);
  await run.click();
  await expect(page.getByTestId("lab-viewer")).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("devjourney:prototype:v1")!).solvedAt)).not.toBeNull();

  // Recall: open early (tester mode) and answer all four.
  await page.getByTestId("proto-tab-recall").click();
  await page.getByTestId("proto-recall-r1-input").fill("0.4");
  await page.getByTestId("proto-recall-r1").getByRole("button", { name: "Check" }).click();
  await page.getByTestId("proto-recall-r2-0").click();
  await page.getByTestId("proto-recall-r3-unsure").click();
  await page.getByTestId("proto-recall-r4-input").fill("0,65");
  await page.getByTestId("proto-recall-r4").getByRole("button", { name: "Check" }).click();
  await expect(page.getByTestId("proto-recall-done")).toBeVisible();

  await page.getByTestId("proto-results-code").locator("summary").click();
  const code = await page.getByTestId("proto-code").inputValue();
  expect(code).toMatch(/^DJP0\./);

  await page.goto("/prototype/results/");
  await page.getByTestId("results-input").fill(`${code}\n`);
  await expect(page.getByTestId("results-count")).toContainText("1 tester (1 touch first, 0 read first)");
  const row = page.getByTestId("results-table").locator("tbody tr");
  await expect(row).toContainText("Kiwi");
  await expect(row).toContainText("2/3");
  await expect(row.locator("td").nth(12)).toHaveText("1");
  await expect(row).toContainText("3/4 (1 unsure)");
  expect(errors).toEqual([]);
});

test("without tester mode, Recall opens straight after Code for now (RECALL_OPEN_NOW)", async ({ page }) => {
  await page.goto("/prototype/fk2r/?order=read");
  await page.getByTestId("proto-group-working").check({ force: true });
  await page.getByTestId("proto-start").click();
  // Read first: the explanation opens before the arm.
  await expect(page.getByTestId("proto-lesson")).toHaveAttribute("data-step", "explain");
  await expect(page.getByTestId("proto-depth-maths")).toHaveAttribute("aria-checked", "true");
  // Pretend the code was solved just now.
  await page.evaluate(() => {
    const k = "devjourney:prototype:v1";
    const s = JSON.parse(localStorage.getItem(k)!);
    s.solvedAt = Date.now();
    localStorage.setItem(k, JSON.stringify(s));
  });
  await page.reload();
  await page.getByTestId("proto-tab-recall").click();
  await expect(page.getByTestId("proto-recall-wait")).toHaveCount(0);
  await expect(page.getByTestId("proto-recall-r1")).toBeVisible();
});

const IK_SOLUTION = readFileSync(join(process.cwd(), "content/prototypes/ik2r/solution/grabby/arm.py"), "utf-8");

test("lesson 2, inverse kinematics: the index links it, the explainer works, and the fix passes", async ({ page }) => {
  test.setTimeout(150_000);
  const errors = trackPageErrors(page);
  await page.goto("/prototype/");
  await expect(page.getByTestId("proto-index").locator("li")).toHaveCount(3);
  await page.goto("/prototype/ik2r/?order=touch&tester=1");
  await page.getByTestId("proto-nick").fill("Moss");
  await page.getByTestId("proto-group-college").check({ force: true });
  await page.getByTestId("proto-start").click();

  // Touch: box A, then box B on the left.
  await slide(page, 1, -10);
  await slide(page, 2, 84);
  await expect(page.getByTestId("proto-goal-right")).toHaveAttribute("data-reached", "");

  // Explain at the maths depth: the box at (0.6, 0.3) gives cos q2 = 0.1 and q2 = ±84.3°.
  await page.getByTestId("proto-tab-explain").click();
  const ex = page.getByTestId("ik-explainer");
  await expect(ex).toBeVisible();
  await ex.getByTestId("ik-explainer-step-2").click();
  await expect(ex.getByTestId("ik-explainer-formula")).toContainText("0.100");
  await expect(ex.getByTestId("ik-explainer-formula")).toContainText("±84.3°");
  await ex.getByTestId("ik-explainer-x").fill("1");
  await expect(ex).not.toHaveAttribute("data-reachable", "");
  await expect(ex.getByTestId("ik-explainer-formula")).toContainText("out of reach");

  // Code: the college default is "write it"; the solution passes every check.
  await page.getByTestId("proto-tab-code").click();
  await expect(page.getByTestId("proto-task-write")).toHaveAttribute("aria-checked", "true");
  await expect(page.getByTestId("proto-run")).toBeEnabled({ timeout: 60_000 });
  await setCode(page, "/proto/write/grabby/arm.py", IK_SOLUTION);
  await page.getByTestId("proto-run").click();
  await expect(page.getByTestId("run-summary")).toContainText("All", { timeout: 30_000 });
  // Its own session: the first lesson's stays untouched.
  expect(await page.evaluate(() => localStorage.getItem("devjourney:prototype:v1:ik2r"))).toContain("Moss");
  expect(await page.evaluate(() => localStorage.getItem("devjourney:prototype:v1"))).toBeNull();
  expect(errors).toEqual([]);
});

const LINE_SOLUTION = readFileSync(join(process.cwd(), "content/prototypes/line2r/solution/grabby/arm.py"), "utf-8");

test("lesson 3, straight lines: the explainer shows the arc and the waypoints, and the solution passes", async ({ page }) => {
  test.setTimeout(150_000);
  const errors = trackPageErrors(page);
  await page.goto("/prototype/line2r/?order=read");
  await page.getByTestId("proto-group-college").check({ force: true });
  await page.getByTestId("proto-start").click();

  // Explain at the maths depth: halfway in the angles the hand is 141 mm off the line;
  // 4 pieces leave about 12 mm, 20 pieces under a millimetre.
  await expect(page.getByTestId("proto-lesson")).toHaveAttribute("data-step", "explain");
  await page.getByTestId("proto-depth-maths").click();
  const ex = page.getByTestId("line-explainer");
  await expect(ex).toBeVisible();
  await expect(ex.getByTestId("line-explainer-formula")).toContainText("141 mm");
  await ex.getByTestId("line-explainer-step-1").click();
  await expect(ex.getByTestId("line-explainer-formula")).toContainText("103.0°");
  await ex.getByTestId("line-explainer-step-2").click();
  await expect(ex.getByTestId("line-explainer-formula")).toContainText("12 mm");
  await ex.getByTestId("line-explainer-n").fill("20");
  await expect(ex.getByTestId("line-explainer-formula")).toContainText("0.5 mm");
  await expect(page.getByTestId("proto-primer")).toContainText("splitting a line");

  // Code: the solution passes every check.
  await page.getByTestId("proto-tab-code").click();
  await expect(page.getByTestId("proto-task-write")).toHaveAttribute("aria-checked", "true");
  await expect(page.getByTestId("proto-run")).toBeEnabled({ timeout: 60_000 });
  await setCode(page, "/proto/write/grabby/arm.py", LINE_SOLUTION);
  await page.getByTestId("proto-run").click();
  await expect(page.getByTestId("run-summary")).toContainText("All", { timeout: 30_000 });
  expect(errors).toEqual([]);
});

test("a learner starts Level 1 from the home page with no tester extras", async ({ page }) => {
  await page.goto("/");
  // The first-visit welcome sits on top; the card is under it, pointing at the robot arms road.
  await expect(page.getByTestId("start-arms")).toHaveAttribute("href", /\/robot-arms\/$/);
  await page.goto("/robot-arms/");
  await expect(page.getByTestId("road-next")).toHaveAttribute("href", /\/prototype\/fk2r\/$/);
  await page.goto("/prototype/");
  await expect(page.getByTestId("proto-index")).toBeVisible();
  await page.goto("/prototype/fk2r/?order=touch");
  await expect(page.getByTestId("proto-nick")).toHaveCount(0);
  await page.getByTestId("proto-group-school").check({ force: true });
  await page.getByTestId("proto-start").click();
  await expect(page.getByTestId("proto-results-code")).toHaveCount(0);
  await expect(page.getByTestId("proto-reset")).toBeVisible();
});
