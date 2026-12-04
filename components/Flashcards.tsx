"use client";
// Flashcards for the exam topics (/exam-room/cards/). Self-graded: read the question, say the
// answer, flip, then "I knew it" or "Not yet" (lib/game/flashcards.ts schedules the card). A
// missed card comes round again at the end of today's session. The topic filter follows the
// URL hash (#s49-t04), so a walkthrough can link straight to its own cards.
// Keys: Space or Enter flips; 1 = not yet, 2 = knew it.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { FlashCard, FlashDeck } from "@/lib/content/types";
import { deckStats, grade, readDeckSaved, sessionQueue, writeDeckSaved, type DeckSaved } from "@/lib/game/flashcards";
import { dayKey } from "@/lib/game/rules";
import { useIsClient } from "@/lib/useIsClient";
import Markdown from "./Markdown";
import Icon from "./icons/Icon";

type Session = { queue: FlashCard[]; at: number; flipped: boolean; knew: number; missed: string[]; requeued: Set<string> };

export default function Flashcards({ deck }: { deck: FlashDeck }) {
  const isClient = useIsClient();
  const [saved, setSaved] = useState<DeckSaved>({});
  const [topic, setTopic] = useState<string>("");
  const [session, setSession] = useState<Session | null>(null);
  const [today, setToday] = useState("");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setSaved(readDeckSaved(deck.id));
      setToday(dayKey(new Date()));
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (deck.cards.some((c) => c.ticket === h)) setTopic(h);
    });
    return () => cancelAnimationFrame(id);
  }, [deck]);

  const topics = useMemo(() => {
    const seen = new Map<string, string>();
    for (const c of deck.cards) if (!seen.has(c.ticket)) seen.set(c.ticket, c.ticketTitle);
    return [...seen.entries()];
  }, [deck]);
  const cards = useMemo(() => (topic ? deck.cards.filter((c) => c.ticket === topic) : deck.cards), [deck, topic]);
  const stats = deckStats(cards, saved, today);

  function start(all = false) {
    const queue = all ? cards : sessionQueue(cards, saved, today);
    setSession({ queue, at: 0, flipped: false, knew: 0, missed: [], requeued: new Set() });
  }

  function answer(knew: boolean) {
    if (!session) return;
    const card = session.queue[session.at];
    const next = { ...saved, [card.id]: grade(saved[card.id], knew, today) };
    setSaved(next);
    writeDeckSaved(deck.id, next);
    const requeue = !knew && !session.requeued.has(card.id);
    setSession({
      ...session,
      queue: requeue ? [...session.queue, card] : session.queue,
      requeued: requeue ? new Set([...session.requeued, card.id]) : session.requeued,
      at: session.at + 1,
      flipped: false,
      knew: session.knew + (knew && !session.missed.includes(card.id) ? 1 : 0),
      missed: knew || session.missed.includes(card.id) ? session.missed : [...session.missed, card.id],
    });
  }

  const current = session && session.at < session.queue.length ? session.queue[session.at] : null;

  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && (e.target.tagName === "SELECT" || e.target.tagName === "INPUT")) return;
      if (!session?.flipped && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setSession((s) => (s ? { ...s, flipped: true } : s));
      } else if (session?.flipped && e.key === "1") answer(false);
      else if (session?.flipped && e.key === "2") answer(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!isClient || !today) return <div className="p-8 text-center text-slate-400">Shuffling the cards…</div>;

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:py-8" data-testid="flashcards">
      <header>
        <p className="text-sm text-slate-300">
          <Link href="/exam-room/" className="underline decoration-signal underline-offset-4">
            Exam room
          </Link>{" "}
          · Flashcards
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink">{deck.title}</h1>
        <p className="mt-2 text-slate-300">{deck.intro}</p>
      </header>

      {!session || !current ? (
        <section className="rounded-xl border border-rule bg-panel p-4 sm:p-5" data-testid="cards-home">
          {session && (
            <p className="mb-3 rounded-lg border border-pass/50 bg-pass/10 p-3 text-slate-200" data-testid="cards-done">
              <Icon name="check" className="mr-1.5 text-pass" />
              Session done: you knew {session.knew} of {session.knew + session.missed.length} cards first time.
              {session.missed.length > 0 && " The ones you missed come back tomorrow."}
            </p>
          )}
          <label className="block text-sm font-semibold text-ink">
            Topic
            <select
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                setSession(null);
                history.replaceState(null, "", e.target.value ? `#${e.target.value}` : window.location.pathname);
              }}
              className="mt-1 block w-full rounded-md border border-rule bg-page px-2 py-2 text-sm font-normal text-ink"
              data-testid="cards-topic"
            >
              <option value="">All twelve topics ({deck.cards.length} cards)</option>
              {topics.map(([id, title]) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </select>
          </label>
          <p className="mt-3 text-slate-200" data-testid="cards-stats">
            {stats.due} due today · {stats.fresh} new · {stats.learning} learning · {stats.known} known
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {stats.due + Math.min(stats.fresh, 10) > 0 ? (
              <button type="button" className="btn-signal rounded-lg px-4 py-2" onClick={() => start()} data-testid="cards-start">
                Start: {stats.due + Math.min(stats.fresh, 10)} cards
              </button>
            ) : (
              <p className="text-slate-300" data-testid="cards-none">
                Nothing due{stats.nextDue ? ` until ${stats.nextDue}` : ""}. Nice.
              </p>
            )}
            <button type="button" className="rounded-lg border border-slate-600 px-3 py-2 text-sm text-ink hover:border-slate-400" onClick={() => start(true)} data-testid="cards-all">
              Go through all {cards.length} anyway
            </button>
          </div>
        </section>
      ) : (
        <section aria-live="polite" className="rounded-xl border-2 border-signal/60 bg-panel p-4 sm:p-6" data-testid="card" data-card={current.id}>
          <p className="flex justify-between text-xs text-slate-300">
            <span>
              Card {session.at + 1} of {session.queue.length}
            </span>
            <Link href={`/ticket/${current.ticket}/`} className="underline underline-offset-2">
              {current.ticketTitle}
            </Link>
          </p>
          <p className="mt-3 text-lg font-semibold text-ink" data-testid="card-front">
            {current.front}
          </p>
          {session.flipped ? (
            <>
              <div className="mt-4 border-t border-rule pt-4 text-[15px] text-slate-200" data-testid="card-back">
                <Markdown text={current.back} />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => answer(false)} className="rounded-lg border border-fail/60 px-3 py-2.5 text-ink hover:bg-fail/10" data-testid="card-missed">
                  Not yet <span className="text-xs text-slate-400">(1)</span>
                </button>
                <button type="button" onClick={() => answer(true)} className="btn-signal rounded-lg px-3 py-2.5" data-testid="card-knew">
                  I knew it <span className="text-xs opacity-80">(2)</span>
                </button>
              </div>
            </>
          ) : (
            <button type="button" onClick={() => setSession({ ...session, flipped: true })} className="btn-signal mt-5 w-full rounded-lg px-4 py-2.5" data-testid="card-flip">
              Show the answer <span className="text-xs opacity-80">(Space)</span>
            </button>
          )}
        </section>
      )}
    </div>
  );
}
