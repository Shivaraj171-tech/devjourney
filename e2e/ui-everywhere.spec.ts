// The parts of the look and the way round that every page shares: the menu with every place,
// the drawings that stand for the stops, the arm that reaches for the pointer, the folded
// skill tree, and an editor painted in the site's own colours.
import { expect, test } from "@playwright/test";
import { seasonTickets, seedSolved, ticketUrl, trackPageErrors } from "./helpers";

const season1 = seasonTickets();

test("the menu reaches every place, closes with Escape and on arrival", async ({ page }) => {
  const errors = trackPageErrors(page);
  await seedSolved(page, []);
  const button = page.getByTestId("site-menu-button");
  const menu = page.getByTestId("site-menu");
  await expect(menu).toBeHidden();
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  const hrefs = await menu.getByRole("link").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  expect(hrefs.length).toBeGreaterThan(10);
  for (const href of hrefs) expect((await page.request.get(href)).status(), href).toBe(200);

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();

  await button.click();
  await menu.getByRole("link", { name: /Playground/ }).click();
  await expect(page).toHaveURL(/\/playground\/$/);
  await expect(menu).toBeHidden();
  expect(errors).toEqual([]);
});

test("the menu closes on a press outside it", async ({ page }) => {
  await seedSolved(page, []);
  await page.getByTestId("site-menu-button").click();
  await expect(page.getByTestId("site-menu")).toBeVisible();
  await page.mouse.click(720, 850);
  await expect(page.getByTestId("site-menu")).toBeHidden();
});

for (const width of [360, 768, 1024, 1280]) {
  test(`the top bar fits ${width} px with a long XP total`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await seedSolved(page, season1);
    await page.getByTestId("xp-total").evaluate((el) => (el.textContent = "38450 XP"));
    const button = (await page.getByTestId("site-menu-button").boundingBox())!;
    expect(button.x + button.width).toBeLessThanOrEqual(width);
    // Nothing overlaps: the last nav link ends before the XP starts.
    const nav = await page.getByRole("navigation", { name: "Main" }).getByRole("link").evaluateAll((as) => Math.max(...as.map((a) => a.getBoundingClientRect().right)));
    const xp = (await page.getByTestId("xp-total").boundingBox())!;
    expect(nav).toBeLessThanOrEqual(xp.x);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("the arm reaches for the pointer, and says when a point is too far", async ({ page }) => {
  await seedSolved(page, []);
  const arm = page.getByTestId("reach-arm");
  const answer = page.getByTestId("reach-arm-answer");
  await arm.scrollIntoViewIfNeeded();
  const box = (await arm.locator("svg").boundingBox())!;
  const at = (x: number, y: number) => page.mouse.move(box.x + (x / 520) * box.width, box.y + (y / 230) * box.height);
  await at(240, 60);
  await expect(answer).toHaveText(/^Shoulder −?\d+°, elbow −?\d+°$/);
  // The hand (the last circle) arrives at the ring (the first one).
  const gap = () =>
    arm.locator("circle").evaluateAll((cs) => {
      const p = (c: Element) => [Number(c.getAttribute("cx")), Number(c.getAttribute("cy"))];
      const [a, b] = [p(cs[0]), p(cs[cs.length - 1])];
      return Math.hypot(a[0] - b[0], a[1] - b[1]);
    });
  await expect.poll(gap).toBeLessThan(0.5);
  await at(505, 30);
  await expect(answer).toHaveText("Out of reach");
});

test("every stop on the road has its own drawing, and the home rows say what each module is about", async ({ page }) => {
  await seedSolved(page, season1.slice(0, 1));
  await expect(page.getByTestId("side-floor-s44").getByRole("heading").first()).toContainText("Manipulators · M4 Inverse kinematics");
  await page.goto("/robot-arms/");
  const stops = page.getByTestId("road").locator(":scope > li");
  const n = await stops.count();
  const drawings = await stops.locator("svg[data-art]").evaluateAll((svgs) => svgs.map((s) => s.innerHTML));
  expect(new Set(drawings).size).toBe(n);
});

test("the skill tree unfolds the floor you are on, and any other on a press", async ({ page }) => {
  await seedSolved(page, season1.slice(0, 2));
  await page.goto("/skills/");
  const tree = page.getByTestId("skill-tree");
  await expect(tree.getByRole("button", { name: /^Floor 1/ })).toHaveAttribute("aria-expanded", "true");
  const second = tree.getByRole("button", { name: /^Floor 2/ });
  await expect(second).toHaveAttribute("aria-expanded", "false");
  await second.click();
  await expect(second).toHaveAttribute("aria-expanded", "true");
  await expect(tree.getByRole("link", { name: /Byte's first pull request/ })).toBeVisible();
});

for (const theme of ["dark", "light"] as const) {
  test(`the editor is painted in the ${theme} theme's own editor colour`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await seedSolved(page, []);
    await page.goto(ticketUrl(season1[0].id));
    await page.locator(".monaco-editor .view-lines").first().waitFor();
    // Both colours as the pixels a canvas paints, so oklch and hex compare.
    const [token, editor] = await page.evaluate(() => {
      const paint = (colour: string) => {
        const ctx = document.createElement("canvas").getContext("2d")!;
        ctx.fillStyle = colour;
        ctx.fillRect(0, 0, 1, 1);
        return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)];
      };
      const el = document.querySelector(".monaco-editor .monaco-editor-background")!;
      return [paint(getComputedStyle(document.documentElement).getPropertyValue("--dj-editor")), paint(getComputedStyle(el).backgroundColor)];
    });
    for (let i = 0; i < 3; i++) expect(Math.abs(token[i] - editor[i])).toBeLessThanOrEqual(2);
  });
}
