"use client";
// The home page's one card for robot arms: where to begin, then where to carry on.
import Link from "next/link";
import { useRoad, type RoadStop } from "./useRoad";

export default function ArmsStartCard({ stops }: { stops: RoadStop[] }) {
  const { current, started, next } = useRoad(stops);
  const eyebrow = !next ? "The whole road is done" : started ? "Your robot arms road" : "New here? Start here";
  const small = !next
    ? "From your first two-joint arm to a full pick and place. Revisit any stop."
    : started
      ? `Stop ${current + 1} of ${stops.length}. Next up is "${next.title}".`
      : "Start by moving an arm by hand. No robotics needed, and every stop has something to play with or code.";
  return (
    <Link href="/robot-arms/" data-testid="start-arms" className="block rounded-lg border border-signal px-3 py-2 hover:bg-white/5 sm:p-4">
      <span className="hidden text-xs font-semibold uppercase tracking-wide text-slate-400 sm:block">{eyebrow}</span>
      <span className="block font-display text-base font-bold text-ink sm:mt-1 sm:text-xl">
        <span className="sm:hidden">{started ? "" : "New here? "}</span>Learn robot arms
      </span>
      <span className="mt-1 hidden text-sm text-slate-300 sm:block">{small}</span>
    </Link>
  );
}
