// Build time only: the robot arms road with its tickets and times, read from content/.
import type { RoadStop } from "@/components/arms/useRoad";
import { loadSeasons } from "@/lib/content/load";
import { loadPrototype, prototypeIds } from "@/lib/prototype/load";
import { ROAD } from "./road";

/** A Level 1 lesson takes about half an hour. */
const LEVEL1_MINUTES = 30;

export function loadRoad(): RoadStop[] {
  const seasons = loadSeasons();
  return ROAD.flatMap((s) => {
    if (s.floor === null) {
      const items = prototypeIds().map((id) => ({ id, title: loadPrototype(id).title, href: `/prototype/${id}/` }));
      return [{ ...s, items, minutes: items.length * LEVEL1_MINUTES }];
    }
    const season = seasons.find((x) => x.id === s.floor);
    if (!season) return [];
    return [
      {
        ...s,
        items: season.tickets.map((t) => ({ id: t.id, title: t.title, href: `/ticket/${t.id}/` })),
        minutes: season.tickets.reduce((sum, t) => sum + t.estimatedMinutes, 0),
      },
    ];
  });
}
