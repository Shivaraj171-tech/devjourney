// Never lose progress silently (lib/progress/persist.ts, lib/progress/store.ts):
// failed writes show a warning, unreadable saves are kept and downloadable from Settings,
// and editor typing is saved after a pause (and on leaving the page).
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { editorValue, PROGRESS_KEY, seasonTickets, setEditorFile, ticketUrl, trackPageErrors, waitForPython } from "./helpers";

const UNREADABLE_KEY = "devjourney:progress:unreadable:v1";
const t01 = seasonTickets()[0];
const file = t01.filesEditable[0];

/**
 * Make every write of the progress key throw a DOMException named `name`, as a full
 * ("QuotaExceededError", code 22) or blocked ("SecurityError", code 18) storage does.
 */
async function failWrites(page: Page, name: string) {
  await page.addInitScript(
    ({ key, name }) => {
      const real = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k: string, v: string) {
        if (k === key) throw new DOMException("storage says no", name);
        return real.call(this, k, v);
      };
    },
    { key: PROGRESS_KEY, name },
  );
}

async function seedRaw(page: Page, raw: string) {
  await page.goto("/");
  await page.evaluate(({ key, raw }) => window.localStorage.setItem(key, raw), { key: PROGRESS_KEY, raw });
  await page.reload();
}

const stored = (page: Page, key: string) => page.evaluate((k) => window.localStorage.getItem(k), key);

test("a full storage shows a calm warning instead of pretending to save", async ({ page }) => {
  const errors = trackPageErrors(page);
  await failWrites(page, "QuotaExceededError");
  await page.goto(ticketUrl(t01.id)); // opening a ticket saves (first visit)
  const notice = page.getByTestId("save-notice");
  await expect(notice).toHaveAttribute("data-kind", "quota");
  await expect(notice).toContainText("Your progress isn't being saved");
  await expect(notice).toContainText("storage for the site is full");
  await notice.getByTestId("save-notice-settings").click();
  await expect(page).toHaveURL(/\/settings\/?$/);
  // On Settings the warning stays, without a link to the page you are on.
  await expect(page.getByTestId("save-notice")).toBeVisible();
  await expect(page.getByTestId("save-notice-settings")).toHaveCount(0);
  await page.getByTestId("save-notice-hide").click();
  await expect(page.getByTestId("save-notice")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("blocked storage (private mode) says so", async ({ page }) => {
  await failWrites(page, "SecurityError");
  await page.goto(ticketUrl(t01.id));
  await expect(page.getByTestId("save-notice")).toHaveAttribute("data-kind", "blocked");
  await expect(page.getByTestId("save-notice")).toContainText("won't let the site store anything");
});

test("a corrupt save is kept, offered for download, and only deleted after that", async ({ page }) => {
  const errors = trackPageErrors(page);
  const raw = '{"version":1,"playerName":"Ana","tickets":{"s01-t01":{"solved":tr';
  await seedRaw(page, raw);
  await expect(page.getByTestId("save-notice")).toHaveAttribute("data-kind", "recovered-corrupt");
  await expect(page.getByTestId("save-notice")).toContainText("damaged and couldn't be read");
  expect(JSON.parse((await stored(page, UNREADABLE_KEY))!).raw).toBe(raw);

  // A write (opening a ticket) replaces the unreadable save; the copy stays.
  await page.goto(ticketUrl(t01.id));
  const version = async () => {
    try {
      return JSON.parse((await stored(page, PROGRESS_KEY)) ?? "{}").version;
    } catch {
      return "unreadable";
    }
  };
  await expect.poll(version).toBe(1);
  expect(JSON.parse((await stored(page, UNREADABLE_KEY))!).raw).toBe(raw);

  await page.goto("/settings/");
  const section = page.getByTestId("unreadable-section");
  await expect(section).toContainText("It was damaged");
  await expect(page.getByTestId("unreadable-delete")).toBeDisabled();
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByTestId("unreadable-download").click()]);
  expect(download.suggestedFilename()).toMatch(/^devjourney-unreadable-save-\d{4}-\d{2}-\d{2}\.json$/);
  expect(readFileSync((await download.path())!, "utf-8")).toBe(raw);

  await page.getByTestId("unreadable-delete").click();
  await expect(section).toHaveCount(0);
  expect(await stored(page, UNREADABLE_KEY)).toBeNull();
  await page.reload();
  await expect(page.getByTestId("save-notice")).toHaveCount(0);
  await expect(page.getByTestId("unreadable-section")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a save from a newer version is kept before anything overwrites it", async ({ page }) => {
  const raw = JSON.stringify({ version: 2, playerName: "Ana", profile: { tickets: 41 } });
  await seedRaw(page, raw);
  await expect(page.getByTestId("save-notice")).toHaveAttribute("data-kind", "recovered-newer-version");
  await expect(page.getByTestId("save-notice")).toContainText("from a newer version of DevJourney");
  // Deleting right away (after downloading) still doesn't bring the old save back on reload.
  await page.goto("/settings/");
  await expect(page.getByTestId("unreadable-section")).toContainText("newer version");
  await Promise.all([page.waitForEvent("download"), page.getByTestId("unreadable-download").click()]);
  await page.getByTestId("unreadable-delete").click();
  expect(JSON.parse((await stored(page, PROGRESS_KEY))!).version).toBe(1);
  await page.reload();
  await expect(page.getByTestId("save-notice")).toHaveCount(0);
});

test("a second unreadable save never replaces the kept copy: nothing is written over it", async ({ page }) => {
  const first = JSON.stringify({ savedAt: "2026-11-01T09:00:00.000Z", reason: "corrupt", raw: "first broken save" });
  await page.goto("/");
  await page.evaluate(
    ({ pk, uk, first }) => {
      window.localStorage.setItem(uk, first);
      window.localStorage.setItem(pk, "second broken save");
    },
    { pk: PROGRESS_KEY, uk: UNREADABLE_KEY, first },
  );
  await page.goto(ticketUrl(t01.id)); // would save
  await expect(page.getByTestId("save-notice")).toHaveAttribute("data-kind", "protected");
  expect(await stored(page, PROGRESS_KEY)).toBe("second broken save");
  expect(await stored(page, UNREADABLE_KEY)).toBe(first);

  // Download and delete the old copy: the second save is kept in its place, saving resumes.
  await page.goto("/settings/");
  await Promise.all([page.waitForEvent("download"), page.getByTestId("unreadable-download").click()]);
  await page.getByTestId("unreadable-delete").click();
  expect(JSON.parse((await stored(page, UNREADABLE_KEY))!).raw).toBe("second broken save");
  await expect(page.getByTestId("unreadable-section")).toBeVisible();
});

test("typing is saved after a pause, and right away when the page goes away", async ({ page }) => {
  await page.goto(ticketUrl(t01.id));
  await waitForPython(page);
  const codeIn = async () => JSON.parse((await stored(page, PROGRESS_KEY)) ?? "{}").tickets?.[t01.id]?.code?.[file];

  await setEditorFile(page, t01.id, file, "# draft one\n");
  expect(await codeIn()).toBeUndefined(); // not written on the keystroke
  await expect.poll(codeIn, { timeout: 5_000 }).toBe("# draft one\n");

  // Reload straight after typing: the pending save is flushed on pagehide.
  await setEditorFile(page, t01.id, file, "# draft two\n");
  await page.reload();
  await expect.poll(() => editorValue(page, t01.id, file), { timeout: 30_000 }).toBe("# draft two\n");
});
