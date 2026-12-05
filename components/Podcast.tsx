"use client";
// Listen-along episodes (/exam-room/listen/). Two hosts talk through one exam topic; the browser's
// own speech engine (the Web Speech API, speechSynthesis) reads it aloud, a sentence at a time,
// with a different voice per host where the device has two. Nothing is downloaded or sent
// anywhere, and voices differ by device. The full transcript is always on the page, with the
// line being read highlighted, so it works without sound or without speech support too.
// The episode follows the URL hash (#s49-t04), so a walkthrough can link to its own episode.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PodcastEpisode, PodcastShow } from "@/lib/content/types";
import { minutesOf, sentences } from "@/lib/game/podcast";
import Icon from "./icons/Icon";

const RATES = [0.8, 1, 1.2, 1.5];

function pickVoices(all: SpeechSynthesisVoice[], count: number): (SpeechSynthesisVoice | null)[] {
  const en = all.filter((v) => /^en(-|_|$)/i.test(v.lang));
  const pool = en.length ? en : all;
  // Prefer local voices (they work offline), then any.
  const ordered = [...pool.filter((v) => v.localService), ...pool.filter((v) => !v.localService)];
  return Array.from({ length: count }, (_, i) => ordered[i % Math.max(1, ordered.length)] ?? null);
}

export default function Podcast({ show }: { show: PodcastShow }) {
  const [epId, setEpId] = useState(show.episodes[0]?.id ?? "");
  const [line, setLine] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [supported, setSupported] = useState(true);
  const [voices, setVoices] = useState<(SpeechSynthesisVoice | null)[]>([]);
  const runRef = useRef(0);
  const ep: PodcastEpisode = show.episodes.find((e) => e.id === epId) ?? show.episodes[0];

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      const match = show.episodes.find((e) => e.ticket === h || e.id === h);
      if (match) setEpId(match.id);
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setSupported(false);
        return;
      }
      const load = () => setVoices(pickVoices(window.speechSynthesis.getVoices(), show.voices.length));
      load();
      window.speechSynthesis.addEventListener?.("voiceschanged", load);
    });
    return () => {
      cancelAnimationFrame(id);
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, [show]);

  const stop = useCallback(() => {
    runRef.current++;
    setPlaying(false);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  /** Speak from line `from` to the end; a newer run (pause, skip, new episode) cancels this one. */
  const play = useCallback(
    (from: number) => {
      if (!("speechSynthesis" in window)) return;
      const run = ++runRef.current;
      const synth = window.speechSynthesis;
      synth.cancel();
      setPlaying(true);
      const speakLine = (i: number) => {
        if (run !== runRef.current) return;
        if (i >= ep.lines.length) {
          setPlaying(false);
          return;
        }
        setLine(i);
        const l = ep.lines[i];
        const voice = voices[Math.max(0, show.voices.indexOf(l.who))] ?? null;
        const parts = sentences(l.say);
        const speakPart = (k: number) => {
          if (run !== runRef.current) return;
          if (k >= parts.length) return speakLine(i + 1);
          const u = new SpeechSynthesisUtterance(parts[k]);
          if (voice) u.voice = voice;
          u.lang = voice?.lang ?? "en";
          u.rate = rate;
          // Two hosts on one voice: tell them apart by pitch.
          if (voices.length > 1 && voices[0] === voices[1]) u.pitch = show.voices.indexOf(l.who) === 0 ? 1.15 : 0.85;
          u.onend = () => speakPart(k + 1);
          u.onerror = () => speakPart(k + 1);
          synth.speak(u);
        };
        speakPart(0);
      };
      speakLine(from);
    },
    [ep, voices, rate, show.voices],
  );

  const choose = (id: string) => {
    stop();
    setEpId(id);
    setLine(0);
    const e = show.episodes.find((x) => x.id === id);
    if (e) history.replaceState(null, "", `#${e.ticket}`);
  };

  const idx = show.episodes.findIndex((e) => e.id === ep.id);

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:py-8" data-testid="podcast">
      <header>
        <p className="text-sm text-slate-300">
          <Link href="/exam-room/" className="underline decoration-signal underline-offset-4">
            Exam room
          </Link>{" "}
          / Listen
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink">{show.title}</h1>
        <p className="mt-2 text-slate-300">{show.intro}</p>
        {!supported && (
          <p className="mt-2 rounded-md border border-rule bg-page p-2 text-sm text-slate-200" data-testid="podcast-unsupported">
            This browser can&apos;t read aloud, so here is the transcript to read.
          </p>
        )}
      </header>

      <section className="rounded-xl border border-rule bg-panel p-4 sm:p-5" data-testid="podcast-player">
        <label className="block text-sm font-semibold text-ink">
          Episode
          <select value={ep.id} onChange={(e) => choose(e.target.value)} className="mt-1 block w-full rounded-md border border-rule bg-page px-2 py-2 text-sm font-normal text-ink" data-testid="podcast-episode">
            {show.episodes.map((e, i) => (
              <option key={e.id} value={e.id}>
                {i + 1}. {e.title} (~{Math.max(1, Math.round(minutesOf(e.lines)))} min)
              </option>
            ))}
          </select>
        </label>
        <h2 className="mt-4 font-display text-xl font-bold text-ink" data-testid="podcast-title">
          {ep.title}
        </h2>
        <p className="text-sm text-slate-300">
          Goes with{" "}
          <Link href={`/ticket/${ep.ticket}/`} className="underline underline-offset-2" data-testid="podcast-ticket">
            {ep.ticketTitle}
          </Link>
          {", and "}
          <Link href={`/exam-room/cards/#${ep.ticket}`} className="underline underline-offset-2">
            its flashcards
          </Link>
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {playing ? (
            <button type="button" className="btn-signal rounded-lg px-4 py-2" onClick={stop} data-testid="podcast-pause">
              <Icon name="pause" className="mr-1.5" />
              Pause
            </button>
          ) : (
            <button type="button" className="btn-signal rounded-lg px-4 py-2 disabled:opacity-60" onClick={() => play(line >= ep.lines.length - 1 && line > 0 ? 0 : line)} disabled={!supported} data-testid="podcast-play">
              <Icon name="play" className="mr-1.5" />
              {line > 0 ? "Resume" : "Play"}
            </button>
          )}
          <button type="button" className="rounded-lg border border-slate-600 px-3 py-2 text-sm text-ink hover:border-slate-400 disabled:opacity-50" disabled={line === 0} onClick={() => (playing ? play(line - 1) : setLine(line - 1))} data-testid="podcast-back">
            Back a line
          </button>
          <button type="button" className="rounded-lg border border-slate-600 px-3 py-2 text-sm text-ink hover:border-slate-400 disabled:opacity-50" disabled={line >= ep.lines.length - 1} onClick={() => (playing ? play(line + 1) : setLine(line + 1))} data-testid="podcast-skip">
            Skip a line
          </button>
          <label className="ml-auto text-sm text-slate-300">
            Speed{" "}
            <select
              value={rate}
              onChange={(e) => {
                setRate(Number(e.target.value));
                if (playing) stop();
              }}
              className="rounded-md border border-rule bg-page px-1.5 py-1 text-ink"
              data-testid="podcast-rate"
            >
              {RATES.map((r) => (
                <option key={r} value={r}>
                  {r}×
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="mt-2 text-xs text-slate-400">Read aloud by your browser&apos;s built-in voices, so they sound different on each device.</p>

        <ol className="mt-4 space-y-2" data-testid="podcast-transcript">
          {ep.lines.map((l, i) => (
            <li
              key={i}
              data-testid={`podcast-line-${i}`}
              data-current={i === line || undefined}
              aria-current={i === line ? "true" : undefined}
              className={`rounded-md px-3 py-2 text-[15px] ${i === line ? "bg-signal/15 text-ink ring-1 ring-signal/60" : "text-slate-200"}`}
            >
              <button type="button" className="w-full text-left" onClick={() => (playing ? play(i) : setLine(i))}>
                <span className={`mr-2 font-semibold ${show.voices.indexOf(l.who) === 0 ? "text-cyan-400" : "text-amber-400"}`}>{l.who}</span>
                {l.say}
              </button>
            </li>
          ))}
        </ol>

        <div className="mt-4 flex justify-between text-sm">
          {idx > 0 ? (
            <button type="button" className="underline underline-offset-2" onClick={() => choose(show.episodes[idx - 1].id)}>
              ← {show.episodes[idx - 1].title}
            </button>
          ) : (
            <span />
          )}
          {idx < show.episodes.length - 1 && (
            <button type="button" className="underline underline-offset-2" onClick={() => choose(show.episodes[idx + 1].id)} data-testid="podcast-next-episode">
              Next: {show.episodes[idx + 1].title}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
