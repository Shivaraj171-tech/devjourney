// Learning tracks (lib/game/tracks.ts): the chooser in the first-visit dialog, what
// the home screen puts first per track, switching in Settings, reinforcement learning
// shown but never startable, returning players never forced to choose, the track in
// a backup, and axe on every new screen (both themes, desktop and phone).
import { createRequire } from "node:module";
import { expect, test, type Page } from "@playwright/test";
import { bountyTickets, PROGRESS_KEY, readProgress, seasonTickets, sideFloor, trackPageErrors, type TicketInfo, fillRestoreCode } from "./helpers";

const season1 = seasonTickets();
const season2 = seasonTickets("s02-week-two");
const lab = sideFloor("s40-robotics-lab");
const m1 = sideFloor("s41-manipulators-m1");
const bounties = bountyTickets();
/** The Python bridge into robotics (season.yaml `opens: start`), on builds that have it. */
const bridge = (() => {
  try {
    return sideFloor("s39-python-for-robotics");
  } catch {
    return null;
  }
})();
/** Robot Python Basics: open from the start too, and listed before the bridge on the robotics track. */
const basics = (() => {
  try {
    return sideFloor("s38-robot-python-basics");
  } catch {
    return null;
  }
})();
/** The first robotics floor for a beginner: Robot Python Basics, else the bridge. */
const startFloor = basics ?? bridge;
const AXE = createRequire(__filename).resolve("axe-core/axe.min.js");

/** A save with these tickets merged, onboarded, and (optionally) a track. */
async function seed(page: Page, solved: TicketInfo[], extra: Record<string, unknown> = {}) {
  await page.goto("/");
  await page.evaluate(
    ({ key, ids, extra }) => {
      const now = new Date().toISOString();
      const tickets: Record<string, unknown> = {};
      for (const id of ids) {
        tickets[id] = { code: {}, runs: 1, hintsUsed: 0, solved: true, solvedAt: now, solveXp: 100, quizFirstPick: [], quizDone: true, quizFirstTryCorrect: 0, quizXp: 0 };
      }
      window.localStorage.setItem(key, JSON.stringify({ version: 1, playerName: "You", startedAt: now, activeDays: [], onboarded: true, tickets, ...extra }));
    },
    { key: PROGRESS_KEY, ids: solved.map((t) => t.id), extra },
  );
  await page.reload();
  await expect(page.getByTestId("next-slip")).toBeVisible();
}

/** The home's section test ids, top to bottom. */
async function sectionOrder(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll("section[aria-labelledby]"))
      .map((s) => s.getAttribute("aria-labelledby"))
      .filter((id): id is string => ["open-now-title", "robotics-title", "building-title", "side-floors-title"].includes(id ?? "")),
  );
}

async function axeViolations(page: Page): Promise<string[]> {
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async () => {
    // @ts-expect-error axe is injected above
    const result = await window.axe.run(document);
    return result.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test("first visit: the chooser is one radio group in the intro, keyboard first, and the pick is saved", async ({ page }) => {
  const errors = trackPageErrors(page);
  await page.goto("/");
  const dialog = page.getByTestId("onboarding");
  await expect(dialog).toBeVisible();
  // Focus still starts on the one next step.
  await expect(dialog.getByRole("button", { name: /Let's go/ })).toBeFocused();

  const group = dialog.getByRole("radiogroup", { name: "Where do you want to start?" });
  const radios = group.getByRole("radio");
  await expect(radios).toHaveCount(3);
  await expect(radios.nth(0)).toHaveAccessibleName(/^Python coding/);
  await expect(radios.nth(1)).toHaveAccessibleName(/^Robotics/);
  await expect(radios.nth(2)).toHaveAccessibleName(/^Mix freely/);
  // Python is the default; one Tab stop; the arrow keys move the choice.
  await expect(radios.nth(0)).toHaveAttribute("aria-checked", "true");
  await expect(group.locator('[tabindex="0"]')).toHaveCount(1);
  await radios.nth(0).focus();
  await page.keyboard.press("ArrowDown");
  await expect(radios.nth(1)).toBeFocused();
  await expect(radios.nth(1)).toHaveAttribute("aria-checked", "true");
  await expect(radios.nth(0)).toHaveAttribute("aria-checked", "false");
  // Tab leaves the group (and stays inside the dialog).
  await page.keyboard.press("Tab");
  expect(await dialog.evaluate((d) => d.contains(document.activeElement) && document.activeElement?.getAttribute("role") !== "radio")).toBe(true);

  await dialog.getByRole("button", { name: /Let's go/ }).click();
  await expect(dialog).toHaveCount(0);
  const p = await readProgress(page);
  expect(p.onboarded).toBe(true);
  expect(p.track).toBe("robotics");
  expect(await sectionOrder(page)).toEqual(["robotics-title", "building-title", "side-floors-title"]);
  await expect(page.getByTestId("track-link")).toHaveText("Change track");
  expect(errors).toEqual([]);
});

test("Esc closes the intro without choosing: the home is the Python story with a quiet link", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("onboarding")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("onboarding")).toHaveCount(0);
  const p = await readProgress(page);
  expect(p.onboarded).toBe(true);
  expect(p.track).toBeUndefined();
  expect(await sectionOrder(page)).toEqual(["building-title", "side-floors-title"]);
  await expect(page.getByTestId("track-link")).toHaveText("Choose a track");
});

test("reinforcement learning is shown as Coming soon and can't be started; Python meanwhile can", async ({ page }) => {
  await page.goto("/");
  const dialog = page.getByTestId("onboarding");
  const rl = dialog.getByTestId("track-rl");
  await expect(rl).toContainText("Reinforcement learning");
  await expect(rl).toContainText("Coming soon");
  // Not a radio, not a link to a ticket, no date.
  await expect(dialog.getByRole("radio", { name: /Reinforcement/ })).toHaveCount(0);
  await expect(rl.locator("a")).toHaveCount(0);
  await expect(rl).not.toContainText(/\b20\d\d\b|January|spring|summer|autumn|winter/i);
  await rl.getByRole("button", { name: "Start with Python meanwhile" }).click();
  await expect(dialog).toHaveCount(0);
  expect((await readProgress(page)).track).toBe("python");

  // On the home: the same honest row, on every track.
  await expect(page.getByTestId("rl-coming-soon")).toContainText("Reinforcement learning, coming soon.");
  await expect(page.getByTestId("rl-coming-soon").locator("a")).toHaveCount(0); // already on Python
  await seed(page, [], { track: "robotics" });
  const meanwhile = page.getByTestId("rl-python-meanwhile");
  await expect(meanwhile).toHaveAttribute("href", new RegExp(`/ticket/${season1[0].id}/?$`));
});

test("a returning player is never prompted: no dialog, only the quiet link, and the Python layout", async ({ page }) => {
  // A save from before onboarding and tracks existed: tickets merged, no `onboarded`, no `track`.
  await page.goto("/");
  await page.evaluate(
    ({ key, ids }) => {
      const now = new Date().toISOString();
      const tickets: Record<string, unknown> = {};
      for (const id of ids) tickets[id] = { code: {}, runs: 1, hintsUsed: 0, solved: true, solvedAt: now, solveXp: 100, quizFirstPick: [], quizDone: true, quizFirstTryCorrect: 0, quizXp: 0 };
      window.localStorage.setItem(key, JSON.stringify({ version: 1, playerName: "You", startedAt: now, activeDays: [], tickets }));
    },
    { key: PROGRESS_KEY, ids: season1.slice(0, 2).map((t) => t.id) },
  );
  await page.reload();
  await expect(page.getByTestId("today-card")).toBeVisible();
  await expect(page.getByTestId("onboarding")).toHaveCount(0);
  await expect(page.getByTestId("track-link")).toHaveText("Choose a track");
  expect(await sectionOrder(page)).toEqual(["building-title", "side-floors-title"]);
  await expect(page.getByTestId("continue")).toHaveAttribute("href", new RegExp(`/ticket/${season1[2].id}/?$`));
  expect((await readProgress(page)).track).toBeUndefined();
  // The link goes to the Track section in Settings.
  await page.getByTestId("track-link").click();
  await expect(page).toHaveURL(/\/settings\/#track-title$/);
  await expect(page.getByTestId("track-section")).toContainText("You haven't picked one yet");
});

test("python track: today's layout, side floors after the story", async ({ page }) => {
  await seed(page, season1, { track: "python" });
  expect(await sectionOrder(page)).toEqual(["building-title", "side-floors-title"]);
  await expect(page.getByTestId("open-now")).toHaveCount(0);
  await expect(page.getByTestId("robotics-floors")).toHaveCount(0);
  await expect(page.getByTestId("side-floors").getByTestId("side-floor-s40")).toHaveCount(1);
  await expect(page.getByTestId("continue")).toHaveAttribute("href", new RegExp(`/ticket/${season2[0].id}/?$`));
});

test("robotics track: robotics floors first, the story below; the slip leads into robotics once it opens", async ({ page }) => {
  // Season 1 not done: every robotics floor is locked and says what opens it; the slip is the story ticket that leads there.
  await seed(page, season1.slice(0, 3), { track: "robotics" });
  expect(await sectionOrder(page)).toEqual(["robotics-title", "building-title", "side-floors-title"]);
  const robotics = page.getByTestId("robotics-floors");
  await expect(robotics.getByTestId("side-floor-s40")).toHaveAttribute("data-state", "locked");
  await expect(robotics.getByTestId("side-floor-s40")).toContainText(/Opens after Floor 1/);
  // With the bridge, robotics starts there; without it, at the story ticket that opens the lab.
  await expect(page.getByTestId("continue")).toHaveAttribute("href", new RegExp(`/ticket/${bridge ? startFloor!.tickets[0].id : season1[3].id}/?$`));
  if (bridge) {
    await expect(robotics.locator('[data-testid^="side-floor-"]').first()).toHaveAttribute("data-testid", basics ? "side-floor-s38" : "side-floor-s39");
    await expect(page.getByTestId("next-slip")).toContainText(basics ? "Robot Python Basics" : "Python for Robotics");
    // Then the bridge, before the Robotics Lab.
    await expect(robotics.locator('[data-testid^="side-floor-"]').nth(basics ? 1 : 0)).toHaveAttribute("data-testid", "side-floor-s39");
  }
  // The labs moved up: the side floors section keeps the Bug Bounty only.
  await expect(page.getByTestId("side-floors").locator('[data-testid^="side-floor-"]')).toHaveCount(0);

  // Season 1 done: the slip offers the Robotics Lab's first ticket, and that floor starts unfolded.
  await seed(page, season1, { track: "robotics" });
  await expect(page.getByTestId("continue")).toHaveAttribute("href", new RegExp(`/ticket/${lab.tickets[0].id}/?$`));
  await expect(page.getByTestId("next-slip")).toContainText("Robotics Lab");
  const first = robotics.locator('[data-testid^="side-floor-"]').first();
  await expect(first).toHaveAttribute("data-testid", "side-floor-s40");
  await expect(first).toHaveAttribute("data-state", "open");
  await expect(first).toHaveAttribute("data-expanded", "true");
});

test("mix track: Open now lists every ticket you can start, one row each, and the locked ones apart", async ({ page }) => {
  await seed(page, season1, { track: "mix" });
  expect(await sectionOrder(page)).toEqual(["open-now-title", "building-title", "side-floors-title"]);
  const list = page.getByTestId("open-now");
  // The story's next ticket, each open side floor's first ticket, and every open bounty.
  const s1 = new Set(season1.map((t) => t.id));
  const openBounties = bounties.filter((b) => !b.requires || s1.has(b.requires));
  // Season 1 done: the starting floors (Robot Python Basics, then the bridge) move to the end of the robotics floors.
  const starts = bridge ? [...(basics ? [basics.tickets[0].id] : []), bridge.tickets[0].id] : [];
  const expected = [season2[0].id, lab.tickets[0].id, m1.tickets[0].id, ...starts, ...openBounties.map((b) => b.id)];
  const rows = list.locator('a[data-testid^="open-now-"]');
  await expect(rows).toHaveCount(expected.length);
  expect(await rows.evaluateAll((els) => els.map((e) => e.getAttribute("data-testid")!.replace("open-now-", "")))).toEqual(expected);
  await expect(list.getByTestId(`open-now-${lab.tickets[0].id}`)).toContainText("Robotics Lab");
  // Honest locks: the next module, and the bounties still waiting on a lesson.
  await expect(list.getByTestId("open-now-locked-s42")).toContainText("Opens after Manipulators · M1.");
  if (openBounties.length < bounties.length) await expect(list.getByTestId("open-now-locked-bounty")).toContainText(`${bounties.length - openBounties.length} more open`);
  // A row is a real start.
  await list.getByTestId(`open-now-${m1.tickets[0].id}`).click();
  await expect(page).toHaveURL(new RegExp(`/ticket/${m1.tickets[0].id}/?$`));
});

test("switching the track in Settings keeps every bit of progress and only reorders the home", async ({ page }) => {
  await seed(page, [...season1, lab.tickets[0]], { track: "python" });
  const before = await readProgress(page);
  await page.goto("/settings/");
  const section = page.getByTestId("track-section");
  const group = section.getByRole("radiogroup", { name: "Track" });
  await expect(group.getByRole("radio", { name: /^Python coding/ })).toHaveAttribute("aria-checked", "true");
  await group.getByRole("radio", { name: /^Mix freely/ }).click();
  await expect(section.getByTestId("track-saved")).toHaveText("Saved. The home screen now puts every open track side by side.");
  await page.keyboard.press("ArrowUp"); // keyboard works here too: Mix -> Robotics
  await expect(group.getByRole("radio", { name: /^Robotics/ })).toHaveAttribute("aria-checked", "true");
  await expect(section.getByTestId("track-saved")).toHaveText("Saved. The home screen now puts Robotics first.");
  const after = await readProgress(page);
  expect(after.track).toBe("robotics");
  expect(after.tickets).toEqual(before.tickets);
  await page.goto("/");
  expect(await sectionOrder(page)).toEqual(["robotics-title", "building-title", "side-floors-title"]);
  await expect(page.getByTestId("robotics-floors").getByTestId(`lab-room-${lab.tickets[0].id}`)).toHaveAttribute("data-state", "done");
  // RL in Settings: shown, never a choice.
  await page.goto("/settings/");
  await expect(page.getByTestId("track-section").getByRole("radio")).toHaveCount(3);
  await expect(page.getByTestId("track-section").getByTestId("track-rl")).toContainText("Coming soon");
});

test("a backup code carries the track: reset, restore, the same track", async ({ page }) => {
  await seed(page, season1.slice(0, 2), { track: "mix" });
  await page.goto("/settings/");
  await page.getByTestId("backup-show-code").click();
  await expect(page.getByTestId("backup-code")).toHaveValue(/^DJB1\./);
  const code = await page.getByTestId("backup-code").inputValue();
  await page.getByTestId("reset-input").fill("RESET");
  await page.getByTestId("reset-button").click();
  expect((await readProgress(page)).track).toBeUndefined();
  await fillRestoreCode(page, code);
  await page.getByTestId("restore-check").click();
  await page.getByTestId("restore-confirm").click();
  await expect(page.getByTestId("restore-done")).toBeVisible();
  expect((await readProgress(page)).track).toBe("mix");
  await expect(page.getByTestId("track-section").getByRole("radio", { name: /^Mix freely/ })).toHaveAttribute("aria-checked", "true");
});

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("python track: the bridge is one sentence under Side floors; robotics gives it a row first", async ({ page }) => {
    test.skip(!bridge, "no Python bridge on this build");
    await seed(page, season1.slice(0, 2), { track: "python" });
    await expect(page.getByTestId("side-floor-s39")).toHaveCount(0);
    await expect(page.getByTestId("side-floor-s38")).toHaveCount(0);
    await expect(page.getByTestId("bridge-inline")).toHaveAttribute("href", new RegExp(`/ticket/${bridge!.tickets[0].id}/?$`));
    await expect(page.getByTestId("side-floors")).toContainText("is open now, 0 of 6 merged.");
    if (basics) await expect(page.getByTestId("start-inline-s38")).toHaveAttribute("href", new RegExp(`/ticket/${basics.tickets[0].id}/?$`));
    await seed(page, season1.slice(0, 2), { track: "robotics" });
    await expect(page.getByTestId("robotics-floors").locator('[data-testid^="side-floor-"]').first()).toHaveAttribute("data-testid", basics ? "side-floor-s38" : "side-floor-s39");
  });
});

// ---------- axe: 0 violations on the chooser, the home per track and Settings ----------

for (const theme of ["dark", "light"] as const) {
  for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    test.describe(`axe, ${theme}, ${size.width}x${size.height}`, () => {
      // Reduced motion: measure the settled page, not the team chat and toasts mid fade-in.
      test.use({ viewport: size, colorScheme: theme, reducedMotion: "reduce" });

      test("chooser, home per track, settings", async ({ page }) => {
        await page.goto("/");
        await expect(page.getByTestId("onboarding").getByRole("radiogroup")).toBeVisible();
        expect(await axeViolations(page), "chooser").toEqual([]);
        for (const track of ["python", "robotics", "mix"]) {
          await seed(page, season1, { track });
          await page.reload(); // the badges toast (fading in) has been shown once: check the settled page
          await expect(page.getByTestId("next-slip")).toBeVisible();
          expect(await axeViolations(page), `home, ${track}`).toEqual([]);
        }
        await page.goto("/settings/");
        await expect(page.getByTestId("track-section")).toBeVisible();
        expect(await axeViolations(page), "settings").toEqual([]);
      });
    });
  }
}
