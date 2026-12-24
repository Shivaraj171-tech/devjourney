"use client";
// How far this learner is along the robot arms road: Level 1 from its saved lessons, every
// other stop from the merged tickets.
import { useLevel1Status } from "@/components/prototype/useLevel1Status";
import { currentStop, type StopCopy } from "@/lib/arms/road";
import { ticketProgress, useProgress } from "@/lib/progress/store";

export type RoadItem = { id: string; title: string; href: string };
export type RoadStop = StopCopy & { items: RoadItem[]; minutes: number };

export function useRoad(stops: RoadStop[]) {
  const progress = useProgress();
  const level1 = useLevel1Status(stops.filter((s) => s.floor === null).flatMap((s) => s.items.map((i) => i.id)));
  const state = stops.map((s) => {
    const isDone = s.items.map((item, i) => (s.floor === null ? level1[i] === "solved" || level1[i] === "done" : ticketProgress(progress, item.id).solved));
    return { done: isDone.filter(Boolean).length, total: s.items.length, next: s.items[isDone.indexOf(false)] as RoadItem | undefined };
  });
  const current = currentStop(state);
  const started = state.some((s) => s.done > 0) || level1.some((s) => s !== "new");
  return { state, current, started, next: current < 0 ? undefined : state[current].next };
}
