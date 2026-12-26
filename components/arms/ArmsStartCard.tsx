"use client";
// The home page's one card for robot arms: where to begin, then where to carry on.
import Link from "next/link";
import StopArt from "./StopArt";
import { useRoad, type RoadStop } from "./useRoad";

export default function ArmsStartCard({ stops }: { stops: RoadStop[] }) {
  const { state, current, started, next } = useRoad(stops);
  const small = !next
    ? "The whole road is done, from your first two-joint arm to a full pick and place. Revisit any stop."
    : started
      ? `Stop ${current + 1} of ${stops.length}. Next up is "${next.title}".`
      : "Start by moving an arm by hand. No robotics needed, and every stop has something to play with or code.";
  return (
    <Link href="/robot-arms/" data-testid="start-arms" className="flex items-center gap-5 rounded-lg border border-slate-700 px-3 py-2 hover:border-slate-500 hover:bg-panel sm:px-5 sm:py-3">
      <StopArt id={stops[Math.max(0, current)]?.id ?? "level1"} className="hidden w-28 shrink-0 sm:block" />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-bold text-ink sm:text-xl">
          {started ? "" : "New here? "}Learn robot arms
        </span>
        <span className="mt-0.5 hidden text-[15px] text-slate-300 sm:block">{small}</span>
        {/* One mark per stop: done, here, still to come. The line above says it in words. */}
        {started && (
          <span aria-hidden className="mt-2.5 hidden max-w-xl gap-1 sm:flex">
            {stops.map((s, i) => (
              <span key={s.id} className={`h-1.5 flex-1 rounded-full ${state[i].done === state[i].total ? "bg-pass" : i === current ? "bg-signal" : "bg-slate-700"}`} />
            ))}
          </span>
        )}
      </span>
      <span aria-hidden className="chevron text-xl text-slate-300" />
    </Link>
  );
}
