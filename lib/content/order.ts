// What unlocks what. Tickets open one after another inside a season; a season
// (an office floor) opens once the nearest ON-CHAIN season before it is complete.
// Off-chain seasons (season.yaml `chain: false`, e.g. the final exam) never gate
// anything themselves, so adding a season before the final needs no code change.
// A side quest (off-chain and not the final, e.g. the Bug Bounty board) is never
// gated as a whole: each of its tickets opens once its own `requires` ticket is
// solved (or right away without one), and none of them gates anything.
// A side FLOOR is a side quest opened as a whole by one ticket (season.yaml
// `requires`, e.g. the Robotics Lab after Season 1): a floor of its own, with
// lessons, whose tickets open one after another. It never gates anything either.
// Its `requires` may be another side floor's ticket (Manipulators M2 needs M1's last
// ticket), so modules open in sequence; that only ever gates later side floors, never
// the story or the final exam (sideFloorGate describes it for the HQ's lock line).
// A side floor may instead list several tickets, ANY of which opens it (season.yaml
// `requires_any`, e.g. the Robotics Lab after Season 1 or after the Python bridge).
// A side floor with `opens: start` (season.yaml) needs nothing: it is open from the first
// visit (the Python bridge). It is still a floor with lessons, never a bounty board.
// Pure functions on minimal shapes, so node can unit-test them.

export type OrderTicket = { id: string; requires?: string | null };
export type OrderSeason = {
  id: string;
  chain?: boolean;
  final?: boolean;
  requires?: string | null;
  /** Side floors: opens once ANY of these is solved (season.yaml `requires_any`). */
  requiresAny?: string[] | null;
  /** Side floors: open from the first visit (season.yaml `opens: start`). */
  opensAtStart?: boolean;
  tickets: OrderTicket[];
};

type Flags = { chain?: boolean; final?: boolean; requires?: string | null; requiresAny?: string[] | null; opensAtStart?: boolean };

/** The tickets that open a side floor, any one of them: `requires_any`, else `[requires]`, else []. */
export function floorOpeners(season: Flags): string[] {
  if (season.requiresAny && season.requiresAny.length > 0) return season.requiresAny;
  return season.requires ? [season.requires] : [];
}

/** A side quest: off-chain but not the final exam (the Bug Bounty board, or a side floor). */
export function isSideQuest(season: Flags): boolean {
  return season.chain === false && season.final !== true;
}

/** A side floor (e.g. the Robotics Lab): a side quest opened as a whole by a ticket (season.yaml `requires` or `requires_any`). */
export function isSideFloor(season: Flags): boolean {
  return isSideQuest(season) && (season.opensAtStart === true || floorOpeners(season).length > 0);
}

/** The Bug Bounty kind of side quest: loose cards, each opened by its own ticket's `requires`. */
export function isBountyBoard(season: Flags): boolean {
  return isSideQuest(season) && !isSideFloor(season);
}

/** The seasons of the story (on-chain floors and the final exam), side quests left out. */
export function mainSeasons<S extends { chain?: boolean; final?: boolean }>(seasons: S[]): S[] {
  return seasons.filter((s) => !isSideQuest(s));
}

/** Index of the nearest on-chain season before `index`, or -1 if there is none. */
export function previousChainSeasonIndex(seasons: OrderSeason[], index: number): number {
  for (let i = index - 1; i >= 0; i--) if (seasons[i].chain !== false) return i;
  return -1;
}

/**
 * The tickets that must all be solved before season `index` opens ([] = open from the start).
 * For a side floor: its openers, any ONE of which opens it (seasonOpen knows the difference).
 */
export function seasonGate(seasons: OrderSeason[], index: number): string[] {
  const season: Flags = seasons[index] ?? {};
  if (isSideFloor(season)) return floorOpeners(season);
  if (isSideQuest(season)) return [];
  const prev = previousChainSeasonIndex(seasons, index);
  return prev === -1 ? [] : seasons[prev].tickets.map((t) => t.id);
}

/** Is season `index` open? A side floor: any of its openers solved; anything else: its whole gate. */
export function seasonOpen(seasons: OrderSeason[], index: number, isSolved: (ticketId: string) => boolean): boolean {
  const season: Flags = seasons[index] ?? {};
  if (isSideFloor(season) && season.opensAtStart) return true;
  const gate = seasonGate(seasons, index);
  return isSideFloor(season) ? gate.some(isSolved) : gate.every(isSolved);
}

/**
 * The ticket that must be solved before `ticketId` opens: the previous ticket in its
 * season, or for a season's first ticket the last ticket of the nearest on-chain
 * season before it. In a side quest: the ticket's own `requires`. null if the ticket
 * is open from the start (or unknown).
 */
export function previousTicketId(seasons: OrderSeason[], ticketId: string): string | null {
  return openingTicketIds(seasons, ticketId)[0] ?? null;
}

/**
 * The tickets ANY of which opens `ticketId`: one ticket (see previousTicketId), or for
 * the first ticket of a `requires_any` side floor every one of its openers. [] if the
 * ticket is open from the start (or unknown).
 */
export function openingTicketIds(seasons: OrderSeason[], ticketId: string): string[] {
  for (const [s, season] of seasons.entries()) {
    const i = season.tickets.findIndex((t) => t.id === ticketId);
    if (i === -1) continue;
    if (isSideFloor(season)) return i > 0 ? [season.tickets[i - 1].id] : floorOpeners(season);
    if (isSideQuest(season)) return season.tickets[i].requires ? [season.tickets[i].requires as string] : [];
    if (i > 0) return [season.tickets[i - 1].id];
    const prev = previousChainSeasonIndex(seasons, s);
    const last = prev === -1 ? undefined : seasons[prev].tickets.at(-1)?.id;
    return last ? [last] : [];
  }
  return [];
}

/**
 * The ticket after `ticketId` in the story ("Next ticket"), skipping side quests.
 * null for the last ticket, and for bounty tickets (back to the office instead).
 * Inside a side floor: the next ticket of that floor (null after its last one).
 */
export function nextStoryTicketId(seasons: OrderSeason[], ticketId: string): string | null {
  const floor = seasons.find((s) => isSideFloor(s) && s.tickets.some((t) => t.id === ticketId));
  if (floor) return floor.tickets[floor.tickets.findIndex((t) => t.id === ticketId) + 1]?.id ?? null;
  const story = mainSeasons(seasons).flatMap((s) => s.tickets.map((t) => t.id));
  const i = story.indexOf(ticketId);
  return i === -1 ? null : (story[i + 1] ?? null);
}

/**
 * The Python bridge: a side floor open from the start (`opens: start`) whose tickets open
 * another side floor (its `requires_any`, e.g. the Robotics Lab). null if there is none.
 */
export function bridgeFloor<S extends OrderSeason>(seasons: S[]): S | null {
  return (
    seasons.find(
      (b) => isSideFloor(b) && b.opensAtStart === true && seasons.some((o) => o !== b && isSideFloor(o) && (o.requiresAny ?? []).some((id) => b.tickets.some((t) => t.id === id))),
    ) ?? null
  );
}

/**
 * The robotics starting floors: every side floor open from the start (`opens: start`), in
 * content order, when this build has a bridge (e.g. Robot Python Basics, then Python for
 * Robotics). [] without a bridge.
 */
export function startFloors<S extends OrderSeason>(seasons: S[]): S[] {
  return bridgeFloor(seasons) ? seasons.filter((s) => isSideFloor(s) && s.opensAtStart === true) : [];
}

/** The bridge prop of the HQ: the bridge's id, the starting floors' ids and their ticket count. */
export function bridgeSummary<S extends OrderSeason>(seasons: S[]): { id: string; lead: string[]; tickets: number } | null {
  const bridge = bridgeFloor(seasons);
  if (!bridge) return null;
  const lead = startFloors(seasons);
  return { id: bridge.id, lead: lead.map((s) => s.id), tickets: lead.reduce((n, s) => n + s.tickets.length, 0) };
}

/** Index of the final-exam season (`final: true`), or -1. */
export function finalSeasonIndex(seasons: OrderSeason[]): number {
  return seasons.findIndex((s) => s.final === true);
}

/** What opens a side floor, for the HQ's "Opens after …" line. */
export type FloorGate =
  /** A story ticket: floor = its 1-based story floor number. */
  | { kind: "story"; floor: number; ticketNumber: number; wholeFloor: boolean }
  /** A ticket of another side floor (sequential modules, e.g. Manipulators M2 after M1). */
  | { kind: "side-floor"; seasonId: string; ticketNumber: number; wholeFloor: boolean };

/**
 * Where side floor `index`'s season-level `requires` lives: a story floor, or another
 * side floor (a side floor may require a ticket of another side floor, so modules open
 * one after another). wholeFloor: it is that floor's last ticket. null if unknown.
 * With `requires_any`: the first way in (sideFloorGates lists them all).
 */
export function sideFloorGate(seasons: OrderSeason[], index: number): FloorGate | null {
  return sideFloorGates(seasons, index)[0] ?? null;
}

/** Every way into side floor `index`, in `requires_any` order; tickets that aren't found are left out. */
export function sideFloorGates(seasons: OrderSeason[], index: number): FloorGate[] {
  const season = seasons[index];
  if (!season || !isSideFloor(season)) return [];
  return floorOpeners(season).flatMap((id) => {
    const gate = ticketGate(seasons, index, id);
    return gate ? [gate] : [];
  });
}

/** Where one opening ticket lives (a story floor or another side floor), or null. */
function ticketGate(seasons: OrderSeason[], index: number, ticketId: string): FloorGate | null {
  const story = mainSeasons(seasons);
  for (const [s, other] of seasons.entries()) {
    const at = other.tickets.findIndex((t) => t.id === ticketId);
    if (at === -1 || s === index) continue;
    const wholeFloor = at === other.tickets.length - 1;
    if (!isSideQuest(other)) return { kind: "story", floor: story.indexOf(other) + 1, ticketNumber: at + 1, wholeFloor };
    if (isSideFloor(other)) return { kind: "side-floor", seasonId: other.id, ticketNumber: at + 1, wholeFloor };
    return null;
  }
  return null;
}

/**
 * "Floor 1", "ticket #3 of Floor 2", "Manipulators · M1" or "ticket #4 of Manipulators · M1".
 * Several gates (`requires_any`): each way in, joined with "or" ("Floor 1 or Python for robotics").
 */
export function floorGateText(gate: FloorGate | FloorGate[], sideFloorName: (seasonId: string) => string): string {
  if (Array.isArray(gate)) return gate.map((g) => floorGateText(g, sideFloorName)).join(" or ");
  const where = gate.kind === "story" ? `Floor ${gate.floor}` : sideFloorName(gate.seasonId);
  return gate.wholeFloor ? where : `ticket #${gate.ticketNumber} of ${where}`;
}
