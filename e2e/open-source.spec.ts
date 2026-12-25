// The licences of the work by others that the site ships are one click from /download/.
import { expect, test } from "@playwright/test";

test("the download page links to the third-party licences, and the file is there", async ({ page, request }) => {
  await page.goto("/download/");
  const href = await page.getByTestId("third-party").getAttribute("href");
  const file = await request.get(href!);
  expect(file.ok()).toBe(true);
  expect(await file.text()).toContain("Mozilla Public License 2.0");
});
