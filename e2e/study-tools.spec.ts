// The exam room's study tools: flashcards (/exam-room/cards/, components/Flashcards.tsx) with
// spaced review. Listen (components/Podcast.tsx) is switched off for now, so its page and
// links must be gone.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { load } from "js-yaml";
import { expect, test } from "@playwright/test";
import { trackPageErrors } from "./helpers";

type Deck = { cards: { id: string; ticket: string; front: string }[] };
type Show = { voices: string[]; episodes: { id: string; ticket: string; title: string; lines: { who: string; say: string }[] }[] };
const root = join(__dirname, "..", "content", "assessment");
const deck = load(readFileSync(join(root, "flashcards", "manipulators.yaml"), "utf-8")) as Deck;
const show = load(readFileSync(join(root, "podcasts", "manipulators.yaml"), "utf-8")) as Show;

test("content: every exam walkthrough (all 22) has flashcards and one episode", () => {
  const tickets = Array.from({ length: 22 }, (_, i) => `s49-t${String(i + 1).padStart(2, "0")}`);
  for (const t of tickets) {
    expect(deck.cards.filter((c) => c.ticket === t).length, t).toBeGreaterThanOrEqual(3);
    expect(show.episodes.filter((e) => e.ticket === t).length, t).toBe(1);
  }
});

test("flashcards: a first session, a missed card comes round again, and the deck remembers", async ({ page }) => {
  const errors = trackPageErrors(page);
  await page.goto("/exam-room/cards/");
  await expect(page.getByTestId("cards-stats")).toHaveText(`0 due today, ${deck.cards.length} new, 0 learning, 0 known`);
  await page.getByTestId("cards-start").click();
  const card = page.getByTestId("card");
  await expect(card).toContainText(`Card 1 of 10`);
  await expect(page.getByTestId("card-front")).toHaveText(deck.cards[0].front);
  await expect(page.getByTestId("card-back")).toHaveCount(0);
  await page.keyboard.press("Space");
  await expect(page.getByTestId("card-back")).toBeVisible();
  // Miss the first card, know the other nine.
  await page.getByTestId("card-missed").click();
  await expect(card).toContainText("Card 2 of 11");
  for (let i = 0; i < 9; i++) {
    await page.getByTestId("card-flip").click();
    await page.keyboard.press("2");
  }
  // The missed card is back at the end.
  await expect(card).toHaveAttribute("data-card", deck.cards[0].id);
  await page.getByTestId("card-flip").click();
  await page.getByTestId("card-knew").click();
  await expect(page.getByTestId("cards-done")).toContainText("you knew 9 of 10 cards first time");
  await page.reload();
  await expect(page.getByTestId("cards-stats")).toHaveText(`0 due today, ${deck.cards.length - 10} new, 10 learning, 0 known`);
  expect(errors).toEqual([]);
});

test("flashcards: a walkthrough's link opens just its topic", async ({ page }) => {
  await page.goto("/exam-room/cards/#s49-t04");
  await expect(page.getByTestId("cards-topic")).toHaveValue("s49-t04");
  const n = deck.cards.filter((c) => c.ticket === "s49-t04").length;
  await expect(page.getByTestId("cards-start")).toHaveText(`Start: ${n} cards`);
});

test("the exam room links to the flashcards, and Listen is switched off for now", async ({ page }) => {
  await page.goto("/exam-room/");
  await expect(page.getByTestId("cards-link")).toHaveAttribute("href", /\/exam-room\/cards\/?$/);
  await expect(page.getByTestId("listen-link")).toHaveCount(0);
  await page.goto("/ticket/s49-t01/");
  await expect(page.getByTestId("walk-listen-first")).toHaveCount(0);
});

test("phone: the cards fit a 390px screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const url of ["/exam-room/cards/"]) {
    await page.goto(url);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), url).toBeLessThanOrEqual(0);
  }
});
