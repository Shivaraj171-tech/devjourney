"use client";
// The robot arms road: one page, every stop in order, one "Start" or "Carry on" button.
// Each module has a toy to play with before its first ticket (components/arms/Toys.tsx).
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { aboutTime } from "@/lib/arms/road";
import type { ProjectLink } from "@/lib/projects/load";
import StopArt from "./StopArt";
import PlayFirst from "./Toys";
import { useRoad, type RoadStop } from "./useRoad";

const onHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

export default function ArmsRoad({ stops, projects }: { stops: RoadStop[]; projects: ProjectLink[] }) {
  const { state, current, started, next } = useRoad(stops);
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  // A link to one stop (/robot-arms/#m3, from its board on the home page) opens that stop's toy.
  const linked = useSyncExternalStore(onHash, () => window.location.hash.slice(1), () => "");
  return (
    <>
      <div className="mt-6">
        {next ? (
          <Link href={next.href} data-testid="road-next" className="btn-signal inline-block rounded-xl px-6 py-3">
            {started ? "Carry on" : "Start"}: {next.title}
          </Link>
        ) : (
          <p className="text-lg font-semibold text-pass" data-testid="road-finished">
            You&apos;ve done the whole road.
          </p>
        )}
      </div>
      <ol className="clear-both mt-8 divide-y divide-rule border-y border-rule" data-testid="road">
        {stops.map((s, i) => {
          const { done, total, next: first } = state[i];
          const here = i === current;
          const finished = done === total;
          const open = toggled[s.id] ?? (here || linked === s.id);
          return (
            <li key={s.id} id={s.id} data-testid={`stop-${s.id}`} data-state={finished ? "done" : here ? "current" : "later"} aria-current={here ? "step" : undefined} className="scroll-mt-20 py-5">
              <div className="flex gap-3 sm:gap-4">
                <span aria-hidden className={`grid h-9 w-9 shrink-0 place-items-center rounded-md border-2 font-display text-lg font-bold ${finished ? "border-pass text-pass" : here ? "border-signal text-ink" : "border-slate-600 text-slate-300"}`}>
                  {finished ? "✓" : i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <StopArt id={s.id} className="float-right ml-3 w-20 sm:hidden" />
                  <h2 className="font-display text-xl font-bold text-ink">{s.title}</h2>
                  <p className="text-sm text-slate-400">
                    {s.subject}
                    {s.optional && ". Optional"}
                  </p>
                  <p className="mt-2 max-w-prose text-slate-200">After this you can {s.can}</p>
                  {s.needs && <p className="mt-1 text-sm text-slate-300">{s.needs}</p>}
                  {s.id === "python" && (
                    <p className="mt-1 text-sm text-slate-300">
                      Never written Python before?{" "}
                      <Link href="/ticket/s01-t01/" className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
                        Begin with the very first ticket
                      </Link>{" "}
                      and come back here.
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                    <Link href={(first ?? s.items[0]).href} data-testid={`stop-${s.id}-link`} className="py-1 font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
                      {finished ? "Look back" : done > 0 ? "Carry on here" : "Go to the first lesson"}
                      <span className="sr-only">: {s.title}</span>
                    </Link>
                    {s.toy && (
                      <button
                        type="button"
                        aria-expanded={open}
                        data-testid={`stop-${s.id}-play`}
                        onClick={() => setToggled((m) => ({ ...m, [s.id]: !open }))}
                        className="min-h-9 rounded border border-slate-600 px-3 py-1 text-slate-100 hover:border-slate-400"
                      >
                        {open ? "Close the toy" : "Play first, no code"}
                        <span className="sr-only">: {s.title}</span>
                      </button>
                    )}
                    <span className="num text-slate-300" data-testid={`stop-${s.id}-count`}>
                      {done} of {total} done, {aboutTime(s.minutes)}
                    </span>
                  </div>
                  {projects
                    .filter((p) => p.stop === s.id)
                    .map((p) => (
                      <p key={p.id} className="mt-3 text-sm text-slate-300" data-testid={`stop-${s.id}-project`}>
                        Then write it yourself:{" "}
                        <Link href={`/build/${p.id}/`} className="text-ink underline underline-offset-4">
                          {p.title}
                        </Link>
                      </p>
                    ))}
                  {s.toy && open && (
                    <div className="mt-4 max-w-3xl">
                      <PlayFirst toy={s.toy} />
                    </div>
                  )}
                </div>
                <StopArt id={s.id} className={`hidden w-44 shrink-0 self-start sm:block lg:w-52 ${finished || here ? "" : "opacity-80"}`} />
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-6 max-w-prose text-slate-200">
        At the end:{" "}
        <Link href="/robot-arms/finish/" data-testid="road-finish" className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
          the exam and your certificate
        </Link>
        .
      </p>
    </>
  );
}
