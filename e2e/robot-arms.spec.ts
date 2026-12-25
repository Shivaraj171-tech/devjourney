// The robot arms road (/robot-arms/): every stop in order, one "Start" / "Carry on" button
// that follows the learner's progress, and a toy with a reachable goal for each module.
import { createRequire } from "node:module";
import { expect, test, type Page } from "@playwright/test";
import { PROGRESS_KEY, seasonTickets, trackPageErrors } from "./helpers";

const AXE = createRequire(__filename).resolve("axe-core/axe.min.js");
const m1 = seasonTickets("s41-manipulators-m1");

async function seed(page: Page, ids: string[]) {
  await page.goto("/robot-arms/");
  await page.evaluate(
    ({ key, ids }) => {
      const now = new Date().toISOString();
      const one = { code: {}, runs: 1, hintsUsed: 0, solved: true, solvedAt: now, solveXp: 100, quizFirstPick: [], quizDone: true, quizFirstTryCorrect: 0, quizXp: 0 };
      localStorage.setItem(key, JSON.stringify({ version: 1, playerName: "You", startedAt: now, activeDays: [], onboarded: true, tickets: Object.fromEntries(ids.map((id) => [id, one])) }));
    },
    { key: PROGRESS_KEY, ids },
  );
  await page.reload();
}

/** Each toy: the slider moves that reach its goal, and what its reading then says. */
const GOALS: { stop: string; toy: string; set: [string, string][]; says: RegExp }[] = [
  { stop: "m1", toy: "turn", set: [["a", "90"]], says: /across0\.00−1\.00up1\.000\.00/ },
  { stop: "m2", toy: "hand", set: [["q1", "42"], ["q2", "73"]], says: /the hand is \d cm from the box/ },
  { stop: "m3", toy: "speed", set: [["q2", "0"]], says: /slowest 0\.00 m\/s/ },
  { stop: "m4", toy: "reach", set: [["x", "0.9"], ["y", "0.6"]], says: /out of reach: even the straight arm is 18\.2 cm too short/ },
  { stop: "m5", toy: "time", set: [["t", "2"]], says: /Quick, and allowed/ },
  { stop: "m6", toy: "weight", set: [["q1", "90"]], says: /shoulder motor 0\.0 N m/ },
  { stop: "m7", toy: "spring", set: [["k", "60"], ["d", "12"]], says: /settled after 0\.\d\d s/ },
  { stop: "m8", toy: "grip", set: [["f", "11"]], says: /Held/ },
  { stop: "m9", toy: "dodge", set: [["fold", "110"]], says: /cm of air/ },
  { stop: "m10", toy: "look", set: [["x", "22"], ["y", "-12"], ["z", "40"]], says: /240 pixels wide/ },
  { stop: "m11", toy: "override", set: [["speed", "20"]], says: /24 cm per second/ },
  { stop: "m12", toy: "ask", set: [["every", "8"]], says: /2\.4 cm off/ },
  { stop: "m13", toy: "sort", set: [["cut", "3"], ["gap", "5"]], says: /3 heaps/ },
  { stop: "m14", toy: "near", set: [["speed", "13"]], says: /24 cm are left/ },
  { stop: "m15", toy: "spare", set: [["turn", "72"]], says: /The cup has moved by 0 cm/ },
];

test("a newcomer sees one start button, nineteen stops, and every toy can be solved", async ({ page }) => {
  const errors = trackPageErrors(page);
  await page.goto("/robot-arms/");
  await expect(page.getByTestId("road").locator(":scope > li")).toHaveCount(19);
  await expect(page.getByTestId("road-next")).toContainText("Start:");
  await expect(page.getByTestId("stop-level1")).toHaveAttribute("data-state", "current");
  for (const g of GOALS) {
    await page.getByTestId(`stop-${g.stop}-play`).click();
    const toy = page.getByTestId(`toy-${g.toy}`);
    await expect(toy).not.toHaveAttribute("data-done", "");
    for (const [slider, value] of g.set) await page.getByTestId(`toy-${g.toy}-${slider}`).fill(value);
    await expect(page.getByTestId(`toy-${g.toy}-reading`)).toHaveText(g.says);
    await expect(toy).toHaveAttribute("data-done", "");
    await expect(page.getByTestId(`toy-${g.toy}-meaning`)).toContainText("Done.");
  }
  expect(errors).toEqual([]);
});

test("Carry on follows progress, skips what you skipped, and opens the toy of the next module", async ({ page }) => {
  // Module 1 finished without Level 1 or the Python stop: go on to module 2, not back.
  await seed(page, m1.map((t) => t.id));
  await expect(page.getByTestId("road-next")).toContainText("Carry on: What is a joint?");
  await expect(page.getByTestId("stop-m1")).toHaveAttribute("data-state", "done");
  await expect(page.getByTestId("toy-hand")).toBeVisible();
  await page.getByTestId("road-next").click();
  await expect(page).toHaveURL(/\/ticket\/s42-t01\/?$/);
  // The home card knows too, and a link to one stop opens that stop's toy.
  await page.goto("/");
  await expect(page.getByTestId("start-arms")).toContainText("Stop 5 of 19");
  await page.goto("/robot-arms/#m6");
  await expect(page.getByTestId("toy-weight")).toBeVisible();
});

for (const scheme of ["dark", "light"] as const) {
  test(`390px phone, ${scheme}: every toy open, no sideways scrolling, no axe violations`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/robot-arms/");
    for (const g of GOALS) await page.getByTestId(`stop-${g.stop}-play`).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.addScriptTag({ path: AXE });
    const found = await page.evaluate(async () => {
      // @ts-expect-error axe is injected above
      const r = await window.axe.run(document);
      return r.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
    });
    expect(found).toEqual([]);
  });
}

test("the laptop page lists all 34 labs, fits a phone, and has no axe violations", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/robot-arms/");
  await page.getByTestId("road-laptop").click();
  await expect(page.getByTestId("laptop-labs").locator("li")).toHaveCount(34);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.addScriptTag({ path: AXE });
  // @ts-expect-error axe is injected above
  expect(await page.evaluate(async () => (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa"] })).violations.map((v: { id: string }) => v.id))).toEqual([]);
});

test("the download page has a zip per system, fits a phone, and has no axe violations", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/robot-arms/");
  await page.getByTestId("road-download").click();
  const links = page.getByTestId("zips").getByRole("link");
  await expect(links).toHaveCount(3);
  await expect(links.nth(0)).toHaveAttribute("href", /\/releases\/download\/pc\/devjourney-windows\.zip$/);
  await expect(links.nth(1)).toHaveAttribute("href", "#mac");
  await expect(links.nth(2)).toHaveAttribute("href", /\/releases\/download\/pc\/devjourney-linux\.zip$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.addScriptTag({ path: AXE });
  // @ts-expect-error axe is injected above
  expect(await page.evaluate(async () => (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa"] })).violations.map((v: { id: string }) => v.id))).toEqual([]);
});
