// Learning tracks (lib/game/tracks.ts): the saved choice, what the home screen puts
// first for each track, and the "Open now" list of the mix track.
import assert from "node:assert/strict";
import { test } from "node:test";
import { homeSections, isTrack, leadTicket, openNow, roboticsOrder, trackBlurb, trackOf, TRACKS, type Lane } from "../game/tracks.ts";

test("three tracks you can pick; reinforcement learning is not one of them yet", () => {
  assert.deepEqual([...TRACKS], ["python", "robotics", "mix"]);
  assert.equal(isTrack("robotics"), true);
  assert.equal(isTrack("rl"), false);
  assert.equal(isTrack(undefined), false);
  assert.equal(isTrack(3), false);
});

test("a save without a track (every save before tracks) is the Python story", () => {
  assert.equal(trackOf({}), "python");
  assert.equal(trackOf({ track: undefined }), "python");
  assert.equal(trackOf({ track: "mix" }), "mix");
  // A value this version doesn't know (a newer app's track) falls back too.
  assert.equal(trackOf({ track: "rl" }), "python");
});

test("home order: python is today's layout; robotics puts its floors first; mix leads with Open now", () => {
  assert.deepEqual(homeSections("python"), ["building", "side-floors"]);
  assert.deepEqual(homeSections("robotics"), ["robotics", "building", "side-floors"]);
  assert.deepEqual(homeSections("mix"), ["open-now", "building", "side-floors"]);
});

const floors = [{ id: "s39" }, { id: "s40" }, { id: "s41" }, { id: "s42" }];

test("robotics: the Python bridge comes first until Season 1 is done, then it moves to the end", () => {
  assert.deepEqual(roboticsOrder(floors, false).map((f) => f.id), ["s39", "s40", "s41", "s42"]);
  assert.deepEqual(roboticsOrder(floors, true).map((f) => f.id), ["s40", "s41", "s42", "s39"]);
  // Several starting floors (Robot Python Basics, then the bridge): all of them first, in that order.
  const more = [{ id: "s38" }, ...floors];
  assert.deepEqual(roboticsOrder(more, false, ["s38", "s39"]).map((f) => f.id), ["s38", "s39", "s40", "s41", "s42"]);
  assert.deepEqual(roboticsOrder(more, true, ["s38", "s39"]).map((f) => f.id), ["s40", "s41", "s42", "s38", "s39"]);
  // No bridge on this build: the floors as they are.
  assert.deepEqual(roboticsOrder(floors.slice(1), false).map((f) => f.id), ["s40", "s41", "s42"]);
});

const lane = (id: string, kind: Lane["kind"], states: string): Lane => ({
  id,
  kind,
  rooms: [...states].map((c, i) => ({ id: `${id}-t0${i + 1}`, state: c === "d" ? "done" : c === "o" ? "open" : "locked" })),
});

test("Open now: one row per lane's next ticket, every open bounty, and the locked lanes listed apart", () => {
  const story = lane("story", "chain", "ddol");
  const bridge = lane("s39", "chain", "do");
  const lab = lane("s40", "chain", "lll");
  const done = lane("s41", "chain", "dd");
  const bounty = lane("s50", "loose", "dool");
  const result = openNow([story, bridge, lab, done, bounty]);
  assert.deepEqual(result.open, [
    { laneId: "story", ticketId: "story-t03" },
    { laneId: "s39", ticketId: "s39-t02" },
    { laneId: "s50", ticketId: "s50-t02" },
    { laneId: "s50", ticketId: "s50-t03" },
  ]);
  // A finished lane is neither open nor locked; a loose lane with locked cards is listed as locked too.
  assert.deepEqual(result.locked, ["s40", "s50"]);
  assert.deepEqual(openNow([]), { open: [], locked: [] });
});

test("the Robotics line says how robotics starts on this build", () => {
  assert.equal(
    trackBlurb("robotics", 0),
    "Grabby the packing arm, then the maths of real robot arms in 3D. Opens after Floor 1 of the Python story.",
  );
  assert.equal(
    trackBlurb("robotics", 6),
    "Grabby the packing arm, then the maths of real robot arms in 3D. Starts with six short Python tickets made for robots, or after Floor 1 of the Python story.",
  );
  assert.match(trackBlurb("robotics", 14), /Starts with 14 short Python tickets/);
  assert.match(trackBlurb("robotics", 1), /Starts with one short Python ticket made for robots/);
  assert.equal(trackBlurb("python", 6), "The Orbit Orders story. Five seasons of Python, fixing and checking what Byte writes.");
  assert.equal(trackBlurb("mix", 0), "All tracks side by side. Pick any open ticket next.");
});

test("the ticket each track puts first", () => {
  const story = lane("story", "chain", "dol");
  const locked = [lane("s40", "chain", "ll"), lane("s41", "chain", "ll")];
  const open = [lane("s39", "chain", "ol"), lane("s40", "chain", "ll")];
  const bounty = [lane("s50", "loose", "o")];
  assert.equal(leadTicket("python", story, open, bounty), "story-t02");
  // Robotics: the first open robotics ticket (the bridge) ...
  assert.equal(leadTicket("robotics", story, open, bounty), "s39-t01");
  // ... and while every robotics floor is locked, the story ticket that opens them.
  assert.equal(leadTicket("robotics", story, locked, bounty), "story-t02");
  // Mix: the first row of Open now.
  assert.equal(leadTicket("mix", story, open, bounty), "story-t02");
  const storyDone = lane("story", "chain", "ddd");
  assert.equal(leadTicket("mix", storyDone, open, bounty), "s39-t01");
  assert.equal(leadTicket("python", storyDone, open, bounty), undefined);
});
