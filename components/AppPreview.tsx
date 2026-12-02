"use client";
// "The robot you're building": a mock-up of the screen on Grabby's base, the
// packing arm every lesson in Seasons 1 to 5 works on. Each merged ticket
// switches on (or repairs) the part of the screen its code drives, so progress
// is something you can see, not just a counter.
// The mapping is keyed by ticket id; tickets that don't change what the screen
// shows (reviews, read-throughs, team tests) aren't listed.
import type { ReactNode } from "react";

type Props = { solved: Set<string>; playerName: string; /** Inside a fold that already has the title and border. */ bare?: boolean };

function Feature({ on, label, children }: { on: boolean; label: string; children: ReactNode }) {
  return (
    <div title={on ? `Shipped: ${label}` : `Not shipped yet: ${label}`} className={`relative rounded-lg ${on ? "" : "pointer-events-none"}`}>
      {/* Not shipped yet: a dashed outline the size of the feature, with its text hidden
          (dimmed text was unreadable and failed contrast; audit flaw 9). */}
      <div className={on ? "" : "invisible"}>{children}</div>
      {!on && <div aria-hidden className="absolute inset-0 rounded-md border border-dashed border-slate-500 bg-slate-800/70" />}
    </div>
  );
}

/** Ticket ids that switch on something visible on Grabby's screen. */
const FEATURE_TICKETS = [
  "s01-t01", "s01-t02", "s01-t03", "s01-t04", "s01-t05", "s01-t06", "s01-t08", "s01-t09", "s01-t10",
  "s02-t02", "s02-t03", "s02-t04",
  "s03-t02", "s03-t05", "s03-t06",
  "s04-t04", "s04-t05",
  "s05-t01", "s05-t02", "s05-t04", "s05-t05", "s05-t06",
];

/** "9/22 features shipped" (also on the folded preview's summary line). */
export function featuresShippedText(solved: Set<string>): string {
  return `${FEATURE_TICKETS.filter((id) => solved.has(id)).length}/${FEATURE_TICKETS.length} features shipped`;
}

function Row({ k, v, tone = "text-slate-100" }: { k: string; v: string; tone?: string }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-slate-300">{k}</span>
      <span className={`font-mono ${tone}`}>{v}</span>
    </div>
  );
}

export default function AppPreview({ solved, playerName, bare = false }: Props) {
  const customer = playerName && playerName !== "You" ? playerName : "Sam";
  const has = (id: string) => solved.has(id);
  const shipped = FEATURE_TICKETS.filter(has).length;

  return (
    <section className={bare ? "px-5 pb-5" : "rounded-xl border border-rule bg-panel p-5"}>
      <div className="flex items-baseline justify-between gap-3">
        {!bare && <h3 className="font-display text-lg font-bold text-ink">The robot you&apos;re building</h3>}
        {!bare && <span className="text-sm text-slate-300">{shipped}/{FEATURE_TICKETS.length} features shipped</span>}
      </div>
      <p className="mt-1 text-sm text-slate-300">Every ticket you merge fixes or adds a piece of the screen on Grabby&apos;s base.</p>

      {/* A picture of the screen: the dashed parts are features not shipped yet (decorative, so one
          text alternative instead of many small labels; audit flaw 9). */}
      <div
        className="mx-auto mt-4 w-full max-w-[300px] rounded-2xl border-4 border-slate-700 bg-slate-950 p-3 shadow-xl"
        data-testid="app-preview"
        role="img"
        aria-label={`Preview of Grabby's screen: ${shipped} of ${FEATURE_TICKETS.length} features shipped so far.`}
      >
        <div className="space-y-1.5 rounded-xl bg-slate-900 p-3 text-[12px] text-slate-100">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-emerald-300">GRABBY · cell 4</span>
            <Feature on={has("s02-t04")} label="Trusted cup badge">
              <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-900">Trusted cup</span>
            </Feature>
          </div>
          <Feature on={has("s01-t01")} label="status line">
            <p className="font-medium">Grabby ready, battery 87%</p>
          </Feature>
          <div className="grid grid-cols-2 gap-1.5">
            <Feature on={has("s01-t02")} label="distance in metres">
              <span className="block rounded-md bg-slate-800 px-2 py-1">Box 0.4 m away</span>
            </Feature>
            <Feature on={has("s01-t03")} label="safety stop">
              <span className="block rounded-md bg-rose-200 px-2 py-1 font-bold text-rose-900">Stop at 200 mm</span>
            </Feature>
          </div>
          <div className="space-y-0.5 rounded-md bg-slate-800 p-2">
            <Feature on={has("s01-t04")} label="tray weight"><Row k="Tray" v="3500 / 5000 g" /></Feature>
            <Feature on={has("s01-t05")} label="hot joints"><Row k="Hot joints" v="none" tone="text-emerald-300" /></Feature>
            <Feature on={has("s01-t06")} label="wrist speed"><Row k="Wrist" v="10°/s" /></Feature>
            <Feature on={has("s02-t02")} label="packing foam"><Row k="Foam 15%" v="300 g" /></Feature>
            <Feature on={has("s03-t06")} label="trip weight"><Row k="Trip" v="2700 g" /></Feature>
          </div>
          <Feature on={has("s01-t08")} label="shelf messages">
            <p>Picking bolts from slot A1</p>
          </Feature>
          <div className="flex flex-wrap gap-1.5">
            <Feature on={has("s01-t09")} label="pre-move check">
              <span className="block rounded-md bg-emerald-200 px-2 py-0.5 font-bold text-emerald-900">Check OK</span>
            </Feature>
            <Feature on={has("s02-t03")} label="new cups don't crash the screen">
              <span className="block rounded-md bg-slate-800 px-2 py-0.5">cup-114: New cup</span>
            </Feature>
            <Feature on={has("s05-t02")} label="regrip waits">
              <span className="block rounded-md bg-slate-800 px-2 py-0.5">Regrip 1, 2, 4, 8 s</span>
            </Feature>
          </div>
          <Feature on={has("s01-t10")} label="pick plans">
            <p className="font-mono text-[11px] text-slate-300">reach box 7 → close gripper → lift</p>
          </Feature>
          <Feature on={has("s03-t02")} label="jobs survive restarts">
            <p>Job 1001 for {customer}: 1700 g</p>
          </Feature>
          <div className="flex flex-wrap gap-1.5">
            <Feature on={has("s03-t05")} label="fast job queue at rush hour">
              <span className="block rounded-md bg-sky-200 px-2 py-0.5 text-sky-900">Queue: 50 new</span>
            </Feature>
            <Feature on={has("s05-t06")} label="label weight">
              <span className="block rounded-md bg-slate-800 px-2 py-0.5">Label: 2 kg</span>
            </Feature>
            <Feature on={has("s05-t01")} label="friendly foam box">
              <span className="block rounded-md bg-slate-800 px-2 py-0.5">Foam: type a whole number</span>
            </Feature>
          </div>
          <Feature on={has("s04-t04")} label="heavy-parcel stickers">
            <p className="rounded-md bg-amber-200 px-2 py-1 text-amber-900">Heavy parcel for McKenzie!</p>
          </Feature>
          <div className="grid grid-cols-2 gap-1.5">
            <Feature on={has("s04-t05")} label="heavy-trip report">
              <span className="block rounded-md bg-slate-800 px-2 py-1">Total counterweight: 2470 g</span>
            </Feature>
            <Feature on={has("s05-t04")} label="fragile list">
              <span className="block rounded-md bg-slate-800 px-2 py-1">Fragile: glass_jars, eggs, bulbs</span>
            </Feature>
          </div>
          <Feature on={has("s05-t05")} label="top picks banner">
            <p className="text-slate-300">Top today: bolts (41), nuts (30), washers (30)</p>
          </Feature>
        </div>
      </div>
    </section>
  );
}
