// Learning tracks: what the learner wants the home screen to put first.
//   python    Python for robot arms (Seasons 1-5) first: Grabby's own code
//   robotics  the Robotics Lab and the Manipulators floors first, the Python floors below
//   mix       every floor side by side, as an "Open now" list
// They are starting points in one course about robot arms, not separate subjects.
// The choice is saved in progress (`track`); saves without one are the Python story.
// Switching never touches progress: it only changes the order of the home screen.
// Pure functions only, so node can unit-test them.

export const TRACKS = ["python", "robotics", "mix"] as const;
export type Track = (typeof TRACKS)[number];
export const DEFAULT_TRACK: Track = "python";

/** The Python bridge into robotics (a side floor of its own; may not exist on every build). */
export const BRIDGE_FLOOR_ID = "s39";
/** Maths for robot arms: listed right before Manipulators Module 1, which it prepares for. */
export const MATHS_FLOOR_ID = "s38";

/** Short names, for Settings, the teacher view and the CSV. */
export const TRACK_LABEL: Record<Track, string> = { python: "Python", robotics: "Robot arms", mix: "Mix freely" };

/** "Robot arms", or "" when unknown (a report made before tracks). */
export function trackLabel(track: Track | null | undefined): string {
  return track ? TRACK_LABEL[track] : "";
}

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/**
 * One line on each track, for the chooser and Settings. `bridgeTickets`: how many tickets the
 * Python bridge has on this build (a side floor with `opens: start` that opens robotics), 0 without one.
 */
export function trackBlurb(track: Track, bridgeTickets: number): string {
  if (track === "python") return "New to coding? Start here. Five floors of Python, all of it code that runs a robot arm.";
  if (track === "mix") return "Python, maths and robot arms side by side. Pick any ticket next.";
  const n = WORDS[bridgeTickets] ?? String(bridgeTickets);
  const start =
    bridgeTickets > 0
      ? `Starts with ${n} short Python ticket${bridgeTickets === 1 ? "" : "s"} made for robots.`
      : "Best once you know a little Python.";
  return `Already code a little? Teach an arm to reach and grasp, then learn the maths of a real six-joint arm in 3D. ${start}`;
}

export function isTrack(v: unknown): v is Track {
  return typeof v === "string" && (TRACKS as readonly string[]).includes(v);
}

/** The saved track, or the Python story for saves without one (or with one this version doesn't know). */
export function trackOf(p: { track?: unknown }): Track {
  return isTrack(p.track) ? p.track : DEFAULT_TRACK;
}

export type HomeSection = "open-now" | "robotics" | "building" | "side-floors";

/** The home screen's sections, top to bottom, under the next-ticket slip. */
export function homeSections(track: Track): HomeSection[] {
  if (track === "robotics") return ["robotics", "building", "side-floors"];
  if (track === "mix") return ["open-now", "building", "side-floors"];
  return ["building", "side-floors"];
}

/**
 * Robotics floors as the robotics track lists them: the bridge first until Season 1 is done,
 * then last. The maths floor stands right before Module 1, after the lab.
 */
export function roboticsOrder<T extends { id: string }>(floors: T[], season1Done: boolean, bridgeId: string = BRIDGE_FLOOR_ID): T[] {
  const bridge = floors.filter((f) => f.id === bridgeId);
  const rest = floors.filter((f) => f.id !== bridgeId && f.id !== MATHS_FLOOR_ID);
  const module1 = rest.findIndex((f) => f.id === "s41");
  rest.splice(module1 < 0 ? rest.length : module1, 0, ...floors.filter((f) => f.id === MATHS_FLOOR_ID));
  return season1Done ? [...rest, ...bridge] : [...bridge, ...rest];
}

/**
 * A line of tickets on the home screen. "chain": they open one after another (the story,
 * a side floor); "loose": each opens on its own (the Bug Bounty board).
 */
export type Lane = { id: string; kind: "chain" | "loose"; rooms: { id: string; state: "done" | "open" | "later" | "locked" }[] };

export type OpenNow = {
  /** Every ticket you can start right now: each chain's next one, every open loose one. */
  open: { laneId: string; ticketId: string }[];
  /** Lanes with work left that you can't start yet (a loose lane with locked cards counts). */
  locked: string[];
};

export function openNow(lanes: Lane[]): OpenNow {
  const open: OpenNow["open"] = [];
  const locked: string[] = [];
  for (const lane of lanes) {
    const ready = lane.rooms.filter((r) => r.state === "open");
    const shown = lane.kind === "chain" ? ready.slice(0, 1) : ready;
    for (const r of shown) open.push({ laneId: lane.id, ticketId: r.id });
    const waiting = lane.rooms.some((r) => r.state === "locked");
    if (waiting && (lane.kind === "loose" || shown.length === 0)) locked.push(lane.id);
  }
  return { open, locked };
}

/**
 * The ticket the home screen's slip offers. python: the story's next ticket. robotics: the
 * first open robotics ticket, or while they are all locked the story ticket that leads there.
 * mix: the first row of Open now.
 */
export function leadTicket(track: Track, story: Lane, robotics: Lane[], other: Lane[]): string | undefined {
  const next = (lanes: Lane[]) => openNow(lanes).open[0]?.ticketId;
  if (track === "robotics") return next(robotics) ?? next([story]);
  if (track === "mix") return next([story, ...robotics, ...other]);
  return next([story]);
}
