// The exam room's study tools: flashcards (/exam-room/cards/, components/Flashcards.tsx) with
// spaced review, and listen-along episodes (/exam-room/listen/, components/Podcast.tsx) read
// aloud by the browser's speech engine. Speech is stubbed here (a fake speechSynthesis that
// "finishes" each sentence at once), so the test sees exactly what would be spoken, in order.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { load } from "js-yaml";
import { expect, test, type Page } from "@playwright/test";
import { trackPageErrors } from "./helpers";

type Deck = { cards: { id: string; ticket: string; front: string }[] };
type Show = { voices: string[]; episodes: { id: string; ticket: string; title: string; lines: { who: string; say: string }[] }[] };
const root = join(__dirname, "..", "content", "assessment");
const deck = load(readFileSync(join(root, "flashcards", "manipulators.yaml"), "utf-8")) as Deck;
const show = load(readFileSync(join(root, "podcasts", "manipulators.yaml"), "utf-8")) as Show;

async function fakeSpeech(page: Page) {
  await page.addInitScript(() => {
    const spoken: { text: string; rate: number }[] = [];
    (window as unknown as { __spoken: typeof spoken }).__spoken = spoken;
    const synth = {
      speaking: false,
      getVoices: () => [
        { name: "A", lang: "en-US", localService: true, default: true, voiceURI: "A" },
        { name: "B", lang: "en-GB", localService: true, default: false, voiceURI: "B" },
      ],
      speak(u: { text: string; rate: number; onend?: () => void }) {
        spoken.push({ text: u.text, rate: u.rate });
        setTimeout(() => u.onend?.(), 5);
      },
      cancel() {},
      pause() {},
      resume() {},
      addEventListener() {},
    };
    Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
    (window as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance = class {
      text: string;
      rate = 1;
      pitch = 1;
      lang = "";
      voice: unknown = null;
      onend?: () => void;
      onerror?: () => void;
      constructor(t: string) {
        this.text = t;
      }
    };
  });
}

test("content: every exam walkthrough (all 19) has flashcards and one episode", () => {
  const tickets = Array.from({ length: 19 }, (_, i) => `s49-t${String(i + 1).padStart(2, "0")}`);
  for (const t of tickets) {
    expect(deck.cards.filter((c) => c.ticket === t).length, t).toBeGreaterThanOrEqual(3);
    expect(show.episodes.filter((e) => e.ticket === t).length, t).toBe(1);
  }
});

test("flashcards: a first session, a missed card comes round again, and the deck remembers", async ({ page }) => {
  const errors = trackPageErrors(page);
  await page.goto("/exam-room/cards/");
  await expect(page.getByTestId("cards-stats")).toHaveText(`0 due today · ${deck.cards.length} new · 0 learning · 0 known`);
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
  await expect(page.getByTestId("cards-stats")).toHaveText(`0 due today · ${deck.cards.length - 10} new · 10 learning · 0 known`);
  expect(errors).toEqual([]);
});

test("flashcards: a walkthrough's link opens just its topic", async ({ page }) => {
  await page.goto("/exam-room/cards/#s49-t04");
  await expect(page.getByTestId("cards-topic")).toHaveValue("s49-t04");
  const n = deck.cards.filter((c) => c.ticket === "s49-t04").length;
  await expect(page.getByTestId("cards-start")).toHaveText(`Start: ${n} cards`);
});

test("listen: plays an episode line by line, two voices, then stops at the end", async ({ page }) => {
  const errors = trackPageErrors(page);
  await fakeSpeech(page);
  const ep = show.episodes[3];
  await page.goto(`/exam-room/listen/#${ep.ticket}`);
  await expect(page.getByTestId("podcast-title")).toHaveText(ep.title);
  await expect(page.getByTestId("podcast-transcript").locator("li")).toHaveCount(ep.lines.length);
  await page.getByTestId("podcast-rate").selectOption("1.2");
  await page.getByTestId("podcast-play").click();
  await expect(page.getByTestId(`podcast-line-${ep.lines.length - 1}`)).toHaveAttribute("aria-current", "true");
  await expect(page.getByTestId("podcast-play")).toBeVisible(); // back to Play: it finished
  const spoken = await page.evaluate(() => (window as unknown as { __spoken: { text: string; rate: number }[] }).__spoken);
  expect(spoken.map((s) => s.text).join(" ")).toBe(ep.lines.map((l) => l.say).join(" "));
  expect(new Set(spoken.map((s) => s.rate))).toEqual(new Set([1.2]));
  expect(errors).toEqual([]);
});

test("listen: without speech support, the transcript is still there", async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as unknown as { speechSynthesis?: unknown }).speechSynthesis;
    Object.defineProperty(window, "speechSynthesis", { value: undefined, configurable: true });
  });
  await page.goto("/exam-room/listen/");
  await expect(page.getByTestId("podcast-transcript").locator("li").first()).toContainText(show.episodes[0].lines[0].say);
});

test("the exam room and the walkthroughs link to both", async ({ page }) => {
  await page.goto("/exam-room/");
  await expect(page.getByTestId("cards-link")).toHaveAttribute("href", /\/exam-room\/cards\/?$/);
  await expect(page.getByTestId("listen-link")).toHaveAttribute("href", /\/exam-room\/listen\/?$/);
  await page.goto("/ticket/s49-t01/");
  await expect(page.getByTestId("walk-listen-first")).toHaveAttribute("href", "/exam-room/listen/#s49-t01");
});

test("phone: cards and the player fit a 390px screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const url of ["/exam-room/cards/", "/exam-room/listen/"]) {
    await page.goto(url);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), url).toBeLessThanOrEqual(0);
  }
});
