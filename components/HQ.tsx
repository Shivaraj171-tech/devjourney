"use client";
// Startup HQ: the home screen (design: docs/design/ui-redesign-plan.md).
//
// One primary action: the next ticket, as an order slip with the only lime
// button on the page. Then the building: the story floors as a directory (the
// floor you're on opens into a board), and the side floors (Robotics Lab,
// Manipulators, Bug Bounty). Every floor and ticket is open from the first visit;
// newcomers see the side floors as rows with what's inside and a link into each. The record (badges, the practice leaderboard,
// the robot you're building) closes the page.
// The learning track (lib/game/tracks.ts) only changes what comes first: python is
// the layout above; robotics puts the robot arm floors above the Python ones; mix adds an
// "Open now" list of every ticket you can start, across tracks.
import Link from "next/link";
import { Fragment, useState, type ReactNode } from "react";
import FloorBoard, { sideFloorIcon, TICKET_TYPE, type Room, type RoomState } from "./FloorBoard";
import Icon from "./icons/Icon";
import NameTag from "./icons/NameTag";
import type { IconName } from "@/lib/icons";
import TodayCard from "./TodayCard";
import GrabbyBench from "./GrabbyBench";
import ReachArm from "./arms/ReachArm";
import StopArt from "./arms/StopArt";
import NextTicketSlip from "./NextTicketSlip";
import { useIsClient } from "@/lib/useIsClient";
import AppPreview, { featuresShippedText } from "./AppPreview";
import DailyWarmup, { warmupSession } from "./DailyWarmup";
import HumanInTheLoop from "./HumanInTheLoop";
import Onboarding from "./Onboarding";
import TeamChat from "./TeamChat";
import { useRoomChanges } from "@/lib/useOfficeSeen";
import { useNewBadges } from "@/lib/useNewBadges";
import BadgeToast from "./BadgeToast";
import { BADGES, currentStreak, FICTIONAL_NOTE, incidentBonus, leaderboard, type BadgeContext } from "@/lib/game/rules";
import { ticketProgress, totalXp, useProgress, actions } from "@/lib/progress/store";
import type { TicketType, Warmup } from "@/lib/content/types";
import { correctSeen, hitlScore, wrongSeen } from "@/lib/game/byte";
import { finalSeasonIndex, previousChainSeasonIndex, seasonReached } from "@/lib/content/order";
import { homeSections, leadTicket, MATHS_FLOOR_ID, openNow, roboticsOrder, trackOf, type HomeSection, type Lane } from "@/lib/game/tracks";
import { ROAD } from "@/lib/arms/road";
import { bountyState } from "@/lib/game/bounty";
import { certificateStatus } from "@/lib/game/skillsCheck";
import SkillsCheckCard from "./SkillsCheckCard";
import BackupReminder from "./BackupReminder";
import BugBounty from "./BugBounty";
import type { BountyCard } from "@/lib/game/bounty";
// Personalization (coding profile, lib/game/profile.ts).
import type { ProfileContent } from "@/lib/game/profile";
import { usePersonalization } from "@/lib/useCodingProfile";
import { boardName } from "./boardName";
import { useMediaQuery } from "@/lib/useMediaQuery";

/** Wider than a phone (Tailwind `sm`): the home shows its boards unfolded. */
const WIDE_QUERY = "(min-width: 640px)";

export type TicketSummary = {
  id: string;
  number: number;
  title: string;
  type: TicketType;
  newConcept: string;
  estimatedMinutes: number;
  hasQuiz: boolean;
  questionCount: number;
  /** Incident tickets only. */
  timeLimitMinutes?: number;
  seasonId: string;
};

export type SeasonSummary = {
  id: string;
  title: string;
  intro: string;
  /** false: off-chain (never gates the next season). */
  chain: boolean;
  /** true: the final exam, shown as "Final exam" on the board. */
  final: boolean;
  tickets: TicketSummary[];
};

/** A side floor (e.g. the Robotics Lab): off the story, opened as a whole by one story ticket. */
export type SideFloorSummary = SeasonSummary & {
  /** The tickets that open the floor, any one of them (season.yaml `requires`, or `requires_any`). */
  requires: string[];
  /** "Floor 1" (or "ticket #4 of Floor 1"): what to finish first. */
  gateText: string;
  icon: string;
  /** The name on the board: season.yaml `short_title`, else the title (e.g. "Manipulators · M1"). */
  label: string;
  /** season.yaml `any_order: true`: every ticket opens with the floor. */
  anyOrder?: boolean;
};

type Props = {
  seasons: SeasonSummary[];
  /** Side floors (the Robotics Lab), shown after the story floors. Never block anything. */
  sideFloors?: SideFloorSummary[];
  warmups: Warmup[];
  hasSkillsCheck: boolean;
  /** The Bug Bounty board (side-quest tickets), shown apart from the floors. */
  bounties?: BountyCard[];
  /** For the coding profile: concepts per ticket and warm-up (no code or answers). */
  profileContent?: ProfileContent;
  /** The Python bridge into robotics (a side floor with `opens: start`), if this build has one. */
  bridge?: { id: string; tickets: number } | null;
};

/** The exam walkthroughs' floor: its board links to the exam room (mock papers, weak spots). */
const EXAM_FLOOR_ID = "s49";

/** The road's stop for a side floor: its drawing, and its plain subject ("Forward kinematics"). */
const stopOf = (floorId: string) => ROAD.find((s) => s.floor === floorId);
const moduleSubject = (floorId: string) => stopOf(floorId)?.subject.match(/^Module \d+: (.+)$/)?.[1];
const artOf = (floorId: string) => (floorId === "s40" ? "lab" : stopOf(floorId)?.id);
/** Exam practice draws on every module, so its row closes the list. */
const examLast = <T extends { id: string }>(floors: T[]) => [...floors.filter((f) => f.id !== EXAM_FLOOR_ID), ...floors.filter((f) => f.id === EXAM_FLOOR_ID)];

/** One line on what's inside each side floor, for its row. */
const SIDE_PREVIEW: Record<string, string> = {
  s40: "Teach Grabby to find, reach and grasp boxes. Every run draws what your code made it do.",
  s41: "Module 1 of the manipulator track: rotations, quaternions and transforms, seen in a 3D viewer.",
  s42: "Module 2: forward kinematics, up to a real six-joint Universal Robots UR7e arm in 3D.",
  s43: "Module 3: Jacobians, singularities and how fast the gripper can move.",
  s44: "Module 4: inverse kinematics, from the law of cosines to Newton-Raphson on the UR7e.",
  s45: "Module 5: trajectories, from smooth timings to straight lines the joints can keep up with.",
  s46: "Module 6: dynamics, from holding an arm up to a simulator you wrote yourself.",
  s47: "Module 7: control, from one joint on a spring to a gripper that presses gently on a lid.",
  s48: "Module 8: grasping, from one fingertip on a carton to a whole pick and place.",
  s38: "The maths the modules use, in eight short tickets: angles, arrows, matrices and slopes. Open from day one.",
  s51: "Module 9: planning, from one link and one post to a way through a cell with two of them.",
  s52: "Module 10: cameras, from one pixel to an arm that follows a box by looking at it.",
  s53: "Module 11: to a real robot, from the file that describes an arm to a slow and checked first run.",
  s54: "Module 12: learning from people, from one recording to a copy you can trust.",
  s55: "Module 13: seeing in depth, from a picture of distances to a part in any position.",
  s56: "Module 14: next to people, from calm sensors to an arm that stops in time.",
  s57: "Module 15: a joint to spare, for elbows that move while the hand stays.",
  s39: "The Python the robot floors use, in six short tickets. Open from day one.",
  s49: "Twenty-two exam-style manipulator problems done by hand, one checked step at a time. Open from day one.",
};

export default function HQ({ seasons, warmups, hasSkillsCheck, bounties = [], profileContent, sideFloors = [], bridge = null }: Props) {
  const progress = useProgress();
  const xp = totalXp(progress);
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  // Date-dependent values are computed after mount (static HTML has no "today").
  const isClient = useIsClient();
  const now = isClient ? new Date() : null;
  const streak = now ? currentStreak(progress.activeDays, now) : 0;

  const allTickets = seasons.flatMap((s) => s.tickets);
  const solved = allTickets.filter((t) => ticketProgress(progress, t.id).solved);
  const current = allTickets.find((t) => !ticketProgress(progress, t.id).solved);

  // Rooms merged since the last visit animate once (lib/game/rooms.ts).
  // Every floor and ticket is open from the first visit: the content order is a suggestion.
  const isSolved = (id: string) => ticketProgress(progress, id).solved;
  const openIds = allTickets.filter((t) => !isSolved(t.id)).map((t) => t.id);
  /**
   * A room's state on its floor: merged ("done"), the suggested next one ("open": the first
   * unmerged ticket in the floor's order, or every one on an any-order floor), or "later":
   * further down the suggested order, but open now like the rest.
   */
  const roomState = (ids: string[], i: number, anyOrder = false): RoomState =>
    isSolved(ids[i]) ? "done" : anyOrder || ids.findIndex((id) => !isSolved(id)) === i ? "open" : "later";
  const fresh = useRoomChanges({ solved: solved.map((t) => t.id), open: openIds }, isClient);
  const personal = usePersonalization(progress, profileContent, now, warmups); // coding profile

  // Phones get the same sections, folded tighter: the home stays near 4,500 px (plan: under 5,000).
  const compact = !useMediaQuery(WIDE_QUERY);

  const hitl = hitlScore(Object.values(progress.tickets));
  const badgeCtx: BadgeContext = {
    streak,
    hitl,
    seasonTicketCounts: Object.fromEntries(seasons.map((s) => [s.id, s.tickets.length])),
    solved: solved.map((t) => {
      const tp = ticketProgress(progress, t.id);
      return {
        type: t.type,
        hintsUsed: tp.hintsUsed,
        runs: tp.runs,
        seasonId: t.seasonId,
        quizPerfect: tp.quizDone && t.questionCount > 0 && tp.quizFirstTryCorrect === t.questionCount,
        falseAlarms: tp.reviewFalseAlarms?.length ?? 0,
        beatTheClock:
          t.timeLimitMinutes !== undefined && !!tp.incidentStartedAt && !!tp.solvedAt
            ? incidentBonus(Date.parse(tp.incidentStartedAt), Date.parse(tp.solvedAt), t.timeLimitMinutes) > 0
            : false,
      };
    }),
  };

  const board = now ? leaderboard({ name: progress.playerName, xp }, progress.activeDays.length) : [];
  const myPlace = board.findIndex((b) => b.isYou) + 1;

  // Progress lives in the browser: avoid flashing "first day" to returning players.
  // Badges earned since the last office visit pop up once.
  const newBadgeIds = useNewBadges(
    BADGES.filter((b) => b.earned(badgeCtx)).map((b) => b.id),
    isClient,
  );

  if (!isClient) {
    return <div className="p-8 text-center text-slate-300">Opening the office…</div>;
  }

  const solvedIds = new Set(solved.map((t) => t.id));
  // Returning: anything merged (a robotics learner may start on a side floor, e.g. the Python bridge).
  const returning = solved.length > 0 || sideFloors.some((f) => f.tickets.some((t) => isSolved(t.id)));

  // Today's warm-up session: ready or done, open from the first visit.
  // Warm-ups on tickets already solved come first, from the robot arm floors too.
  const warmupTickets = [...allTickets, ...sideFloors.flatMap((f) => f.tickets)];
  const warmupSolved = new Set(warmupTickets.filter((t) => isSolved(t.id)).map((t) => t.id));
  const ticketConcepts = Object.fromEntries(warmupTickets.map((t) => [t.id, t.newConcept]));
  const warmupPlan = now ? warmupSession(warmups, progress, warmupSolved, ticketConcepts, now, personal.mastery) : null;
  const warmupAvailable = !!warmupPlan && warmupPlan.items.length > 0;
  const warmupCard = now && warmupAvailable ? (
    <DailyWarmup warmups={warmups} progress={progress} solvedTicketIds={warmupSolved} ticketConcepts={ticketConcepts} now={now} mastery={personal.mastery} />
  ) : null;
  const warmupStatus = warmupPlan?.done ? "done" : warmupAvailable ? "ready" : "none";

  // The floor you're working on starts open; every other floor is a one-line row.
  const currentFloor = current ? seasons.findIndex((s) => s.id === current.seasonId) : seasons.length - 1;
  const hitlHasData = wrongSeen(hitl) + correctSeen(hitl) + hitl.promptsTried + hitl.pending > 0;

  // The final exam is open like everything else. The final skills check is offered once the
  // story before it is done (seasonReached), and the certificate needs it all.
  const finalIndex = finalSeasonIndex(seasons);
  const finalSeason = finalIndex === -1 ? undefined : seasons[finalIndex];
  const finalReached = !!finalSeason && seasonReached(seasons, finalIndex, isSolved);
  const certificate = certificateStatus(
    (finalSeason?.tickets ?? []).map((t) => ({ id: t.id, title: t.title, solved: solvedIds.has(t.id) })),
    progress.skillsCheck,
  );

  // Side floors: rooms and state. Only ONE side floor starts unfolded: the first open one with
  // work left that you've started (or, once the story is done, the first open one with work left).
  const labs = sideFloors.map((lab) => {
    // Every side floor is open from the first visit.
    const labOpen = true;
    const ids = lab.tickets.map((t) => t.id);
    const rooms: Room[] = lab.tickets.map((t, i) => {
      const tp = ticketProgress(progress, t.id);
      return { ticket: t, state: roomState(ids, i, lab.anyOrder), xp: tp.solveXp + tp.quizXp, quizWaiting: t.hasQuiz && !tp.quizDone };
    });
    const started = rooms.some((r) => r.state === "done");
    const workLeft = rooms.some((r) => r.state !== "done");
    return { id: lab.id, lab, labOpen, rooms, workLeft, candidate: labOpen && workLeft && (started || current === undefined) };
  });

  // ---------- the learning track: what the home screen puts first ----------
  const track = trackOf(progress);
  const season1Done = !!seasons[0] && seasons[0].tickets.every((t) => isSolved(t.id));
  // Robotics: the Python bridge first until Season 1 is done. Other tracks keep the content order.
  const roboticsLabs = bridge ? roboticsOrder(labs, season1Done, bridge.id) : labs;
  // Phone, python track: the two starter floors (the bridge and the maths) share one sentence
  // under "Side floors", not rows of their own, so the home stays under its 4,600 px budget. Robotics shows it in its own section.
  const inlineLabs = compact && track === "python" && bridge ? labs.filter((l) => l.id === bridge.id || l.id === MATHS_FLOOR_ID) : [];
  // Same place: of the Manipulators modules only those begun and the next one have a row. The rest
  // are one link to the robot arms road, so a new module doesn't make the phone home longer.
  const modules = labs.filter((l) => l.id !== "s40" && l.lab.requires.length > 0);
  const nextModule = modules.find((l) => l.rooms.every((r) => r.state !== "done"));
  const foldedModules = inlineLabs.length > 0 ? modules.filter((l) => l !== nextModule && l.rooms.every((r) => r.state !== "done")) : [];
  const sideLabs = track === "robotics" ? [] : labs.filter((l) => !inlineLabs.includes(l) && !(returning && foldedModules.includes(l)));
  // Robotics track: the first open robotics floor with work left starts unfolded, started or not.
  const unfoldedLab = track === "robotics" ? roboticsLabs.find((l) => l.labOpen && l.workLeft)?.id : labs.find((l) => l.candidate)?.lab.id;
  const storyLane: Lane = {
    id: "story",
    kind: "chain",
    // One suggested next ticket for the whole story: the first unmerged one in order.
    rooms: allTickets.map((t, i) => ({ id: t.id, state: roomState(allTickets.map((x) => x.id), i) })),
  };
  // An any-order floor still lists one ticket (the suggested next) in "Open now", not all of them.
  const labLanes: Lane[] = roboticsLabs.map((l) => ({ id: l.id, kind: "chain", rooms: l.rooms.map((r) => ({ id: r.ticket.id, state: r.state })) }));
  const bountyLane: Lane = { id: "bounty", kind: "loose", rooms: bounties.map((b) => ({ id: b.id, state: bountyState(b, isSolved) })) };
  // The slip's ticket: python keeps the story's next one; the others ask the track.
  const leadId = track === "python" ? current?.id : leadTicket(track, storyLane, labLanes, []);
  const leadLab = labs.find((l) => l.lab.tickets.some((t) => t.id === leadId));
  const lead = leadLab ? leadLab.lab.tickets.find((t) => t.id === leadId) : allTickets.find((t) => t.id === leadId);
  const leadFloor = lead && !leadLab ? seasons.findIndex((s) => s.id === lead.seasonId) : -1;
  const leadIsExam = !!seasons[leadFloor]?.final;

  // The skills check is offered once ticket 1 is merged, not in minute one (audit flaw 4).
  const showSkillsCard = hasSkillsCheck && progress.onboarded && returning;

  // A quiet way to pick (or change) the track: never a prompt for returning players.
  const trackLink = progress.onboarded || returning ? (
    <Link href="/settings/#track-title" data-testid="track-link" className="shrink-0 py-1 text-sm font-semibold text-slate-200 underline decoration-slate-500 underline-offset-4 hover:text-ink">
      {progress.track ? "Change track" : "Choose a track"}
    </Link>
  ) : null;
  const sections = homeSections(track);
  const linkOn: HomeSection = sections[0];

  /** One side floor's row (the Robotics Lab, a Manipulators module), in whichever section shows it. */
  const labBoard = ({ lab, labOpen, rooms }: (typeof labs)[number], i: number, shown: typeof labs) => {
    // Phone: a module that waits on another side floor keeps its status line; its
    // preview shows once the module before it opens (the M1 row already says what is inside).
    const waitsOnSide = !labOpen && labs.some((o) => o.lab.id !== lab.id && !o.labOpen && o.lab.tickets.some((t) => lab.requires.includes(t.id)));
    // Phone: a locked floor that opens on the same tickets as a row above it (Manipulators M1 after the
    // Robotics Lab) keeps its status line; the row above already shows a preview.
    const sameGateAbove = !labOpen && shown.slice(0, i).some((o) => !o.labOpen && o.lab.gateText === lab.gateText);
    // Phone: every side floor starts as its one-line row (status and what opens it).
    const defaultOpen = !compact && lab.id === unfoldedLab;
    return (
      <FloorBoard
        key={lab.id}
        floor={0}
        season={lab}
        rooms={rooms}
        floorOpen={labOpen}
        label={lab.label}
        plateIcon={sideFloorIcon(lab.id)}
        art={artOf(lab.id)}
        subject={moduleSubject(lab.id)}
        gateText={lab.gateText}
        testId={`side-floor-${lab.id}`}
        roomPrefix="lab-room"
        hasReview={false}
        extra={
          lab.id === EXAM_FLOOR_ID ? (
            <Link href="/exam-room/" data-testid="exam-room-link" className="py-1 text-sm font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
              Exam room: mock paper and weak spots
            </Link>
          ) : !compact && stopOf(lab.id)?.toy ? (
            <Link href={`/robot-arms/#${stopOf(lab.id)?.id}`} data-testid={`road-link-${lab.id}`} className="py-1 text-sm text-slate-300 underline decoration-slate-500 underline-offset-4 hover:text-ink">
              Play first, no code
              <span className="sr-only">: {moduleSubject(lab.id)}</span>
            </Link>
          ) : undefined
        }
        preview={compact && (waitsOnSide || sameGateAbove) ? undefined : SIDE_PREVIEW[lab.id]}
        expanded={toggled[lab.id] ?? defaultOpen}
        onToggle={() => setToggled((m) => ({ ...m, [lab.id]: !(m[lab.id] ?? defaultOpen) }))}
      />
    );
  };

  // ---------- the sections, in the order the track puts them ----------
  const buildingSection = (
    <section aria-labelledby="building-title">
      <SectionHead id="building-title" title="Python for robot arms" link={linkOn === "building" ? trackLink : null} />
      <p className="mt-1 max-w-prose text-slate-300">Learn to code on Grabby&apos;s own code: moves, joints, grippers and payloads. Every floor is open: go in order, or start wherever you like.</p>
      <div className="mt-4 divide-y divide-rule overflow-hidden rounded-xl border border-rule">
        {seasons.map((season, floor) => {
          // Every floor is open; its first unmerged ticket is the suggested next one.
          const floorOpen = true;
          const ids = season.tickets.map((t) => t.id);
          const rooms: Room[] = season.tickets.map((t, i) => {
            const tp = ticketProgress(progress, t.id);
            return {
              ticket: t,
              state: roomState(ids, i),
              xp: tp.solveXp + tp.quizXp,
              quizWaiting: t.hasQuiz && !tp.quizDone,
              fresh: fresh[t.id],
            };
          });
          const defaultOpen = floor === currentFloor;
          return (
            <FloorBoard
              key={season.id}
              floor={floor + 1}
              season={season}
              rooms={rooms}
              floorOpen={floorOpen}
              gateFloor={previousChainSeasonIndex(seasons, floor) + 1}
              extra={
                season.final && certificate.eligible ? (
                  <Link href="/certificate" data-testid="certificate-link" className="inline-block py-1 text-sm font-semibold text-amber-300 hover:underline">
                    Your certificate
                  </Link>
                ) : undefined
              }
              compact={compact && returning}
              expanded={toggled[season.id] ?? defaultOpen}
              onToggle={() => setToggled((m) => ({ ...m, [season.id]: !(m[season.id] ?? defaultOpen) }))}
            />
          );
        })}
      </div>
    </section>
  );

  const sideFloorsSection = (
    <section aria-labelledby="side-floors-title" data-testid="side-floors">
      <SectionHead id="side-floors-title" title={track === "robotics" ? "More practice" : "Robot arms and their maths"} link={linkOn === "side-floors" ? trackLink : null} />
      <p className="mt-1 max-w-prose text-slate-300">
        {track === "robotics" ? "Short mystery bugs, all open now." : "How an arm finds, reaches and grips things. All open now, in any order."}
        {/* Reversed: the Python bridge before the maths. */}
        {[...inlineLabs].reverse().map((l, i) => (
          <Fragment key={l.id}>
            {i === 0 ? " Start with " : " or "}
            <Link href={`/ticket/${(l.rooms.find((r) => r.state === "open") ?? l.rooms[0]).ticket.id}`} data-testid={l.id === bridge?.id ? "bridge-inline" : `inline-${l.id}`} className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
              {l.lab.label}
            </Link>{" "}
            ({l.rooms.filter((r) => r.state === "done").length} of {l.rooms.length} merged){i === inlineLabs.length - 1 && "."}
          </Fragment>
        ))}
      </p>
      {returning ? (
        <div className="mt-4 space-y-6">
          {sideLabs.length > 0 && <div className="divide-y divide-rule overflow-hidden rounded-xl border border-rule">{examLast(sideLabs).map(labBoard)}</div>}
          {foldedModules.length > 0 && (
            <p className="text-slate-300">
              {foldedModules.length} more modules are open on{" "}
              <Link href="/robot-arms/" data-testid="more-modules" className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
                the robot arms road
              </Link>
              .
            </p>
          )}
          <BugBounty
            bounties={bounties}
            isSolved={isSolved}
            xpFor={(id) => {
              const tp = ticketProgress(progress, id);
              return tp.solveXp + tp.quizXp;
            }}
            recommended={personal.recommended}
            foldLocked={compact}
          />
        </div>
      ) : (
        <NewcomerSideFloors sideFloors={examLast(sideLabs.map((l) => l.lab))} bounties={bounties} />
      )}
    </section>
  );

  const roboticsSection = (
    <section aria-labelledby="robotics-title" data-testid="robotics-floors">
      <SectionHead id="robotics-title" title="Robot arms and their maths" link={linkOn === "robotics" ? trackLink : null} />
      <p className="mt-1 max-w-prose text-slate-300">
        {season1Done || !bridge
          ? "Teach Grabby to reach and grasp, then learn the maths of a real six-joint arm in 3D. The Python floors are below."
          : `Every floor here is open. New to Python? ${labs.find((l) => l.id === bridge.id)?.lab.label ?? "The Python bridge"} is the gentlest first stop. The Python floors are below.`}
      </p>
      <div className="mt-4 divide-y divide-rule overflow-hidden rounded-xl border border-rule">{examLast(roboticsLabs).map(labBoard)}</div>
    </section>
  );

  const openNowSection = (
    <OpenNowList
      link={linkOn === "open-now" ? trackLink : null}
      lanes={[storyLane, ...labLanes, bountyLane]}
      ticket={(id) => {
        const lab = labs.find((l) => l.lab.tickets.some((t) => t.id === id));
        const t = lab ? lab.lab.tickets.find((x) => x.id === id) : allTickets.find((x) => x.id === id);
        if (t) {
          const floor = seasons.findIndex((x) => x.id === t.seasonId);
          return { number: t.number, title: t.title, minutes: t.estimatedMinutes, type: t.type, where: lab ? lab.lab.label : seasons[floor]?.final ? "Final exam" : `Floor ${floor + 1}` };
        }
        const b = bounties.find((x) => x.id === id);
        return b ? { number: b.number, title: b.title, minutes: b.estimatedMinutes, type: null, where: "Bug Bounty" } : null;
      }}
      lockedText={(laneId) => {
        const lab = labs.find((l) => l.id === laneId);
        if (lab) return { name: lab.lab.label, text: `Opens after ${lab.lab.gateText}.` };
        const waiting = bountyLane.rooms.filter((r) => r.state === "locked").length;
        return laneId === "bounty" ? { name: "Bug Bounty", text: `${waiting} more open as you learn what each one needs.` } : null;
      }}
    />
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10">
      <BadgeToast ids={newBadgeIds} />
      {now && !progress.onboarded && !returning && <Onboarding bridgeTickets={bridge?.tickets ?? 0} />}

      {returning ? (
        <TodayCard
          playerName={progress.playerName}
          next={lead}
          nextFloor={leadFloor + 1}
          nextWhere={leadLab?.lab.label}
          nextIsExam={leadIsExam && !!lead}
          merged={solved.length}
          total={allTickets.length}
          streak={streak}
          warmup={warmupStatus}
          xp={xp}
          focus={personal.focus}
        />
      ) : (
        <Pitch current={lead} where={leadLab?.lab.label} />
      )}

      <div className="mt-7 space-y-7 sm:mt-14 sm:space-y-14">
        {/* Back-up nudge (lib/progress/backup.ts): only after 7+ days without a backup. */}
        {now && <BackupReminder ticketsMerged={solved.length} startedAt={progress.startedAt} now={now} />}

        {/* Today's warm-up, near the top for returning players (it was at the very bottom). */}
        {warmupCard && (returning ? warmupCard : (
          <details className="rounded-lg border border-rule" data-testid="warmup-fold">
            <summary className="min-h-11 cursor-pointer px-5 py-3 font-display font-bold text-ink">Daily warm-up: {warmupPlan!.items.length} quick questions</summary>
            {warmupCard}
          </details>
        ))}

        {showSkillsCard && <SkillsCheckCard skillsCheck={progress.skillsCheck} finalUnlocked={finalReached} certificateReady={certificate.eligible} />}

        {sections.map((name) => (
          <Fragment key={name}>
            {name === "open-now" && openNowSection}
            {name === "robotics" && roboticsSection}
            {name === "building" && buildingSection}
            {name === "side-floors" && sideFloorsSection}
          </Fragment>
        ))}

        {now && <TeamChat seasons={seasons} progress={progress} streak={streak} now={now} recent={compact ? 1 : undefined} />}

        {/* ---------- your record ---------- */}
        <section aria-labelledby="record-title">
          <h2 id="record-title" className="font-display text-2xl font-bold text-ink">
            Your record
          </h2>
          {hitlHasData && (
            <div className="mt-4">
              <HumanInTheLoop score={hitl} />
            </div>
          )}
          <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10">
            <MiniLeaderboard board={board} myPlace={myPlace} playerName={progress.playerName} rows={compact ? 3 : 5} />
            <Badges ctx={badgeCtx} foldUpNext={compact} />
          </div>
          <div className="mt-6">
            {returning || compact ? (
              <details className="rounded-lg border border-rule" data-testid="app-preview-fold">
                <summary className="min-h-11 cursor-pointer px-5 py-3">
                  <span className="font-display font-bold text-ink">
                    <Icon name="arm" className="mr-2 h-5 w-5" />
                    The robot you&apos;re building
                  </span>
                  <span className="mt-0.5 block text-sm text-slate-300">{featuresShippedText(solvedIds)}</span>
                </summary>
                <AppPreview solved={solvedIds} bare />
              </details>
            ) : (
              <AppPreview solved={solvedIds} />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

/** First visit: the promise on the left, the first ticket as the slip on the right. */
function Pitch({ current, where }: { current: TicketSummary | undefined; where?: string }) {
  return (
    <section aria-labelledby="pitch-title" className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(320px,400px)] md:gap-12">
      <div className="min-w-0">
        <h1 id="pitch-title" className="font-display text-[1.75rem] leading-[1.1] font-bold text-ink sm:text-[2.6rem]">
          Learn robot arms from zero: the Python, the maths, the motion.
        </h1>
        <p className="mt-3 max-w-prose text-base text-slate-200 sm:mt-4 sm:text-lg">
          Start by fixing Grabby, a small robot arm with bugs in its code. Finish with a real six-joint arm that plans, moves and grips with code
          you wrote. Every level is open.
        </p>
        <GrabbyBench state="idle" demo className="mt-4 sm:hidden" />
        <ReachArm className="mt-6 hidden max-w-xl sm:block" />
        <ol className="mt-4 grid max-w-xl sm:mt-6 grid-cols-2 gap-x-4 gap-y-3 text-[15px] text-slate-200 sm:grid-cols-4" aria-label="How a ticket works">
          {["Read the ticket", "Learn the idea", "Fix and run", "Merge it"].map((s, i) => (
            <li key={s} className="flex items-baseline gap-2 border-t border-rule pt-2">
              <span className="num text-sm text-slate-400" aria-hidden>
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-slate-300 sm:mt-6">Short tickets, 10 to 20 minutes. Free, no sign-up, nothing to install.</p>
      </div>
      {current && (
        <NextTicketSlip ticket={current} where={where ?? "Floor 1, your first week"} cta={`Start ticket #${current.number}`} headingLevel={2} kicker="Your first ticket" />
      )}
    </section>
  );
}

/** Newcomers: the side floors, what's inside each, and that every one is open now. */
function NewcomerSideFloors({ sideFloors, bounties }: { sideFloors: SideFloorSummary[]; bounties: BountyCard[] }) {
  const modules = sideFloors.filter((s) => s.id !== "s40" && s.requires.length > 0);
  const rows: { id: string; icon: IconName; name: string; inside: string; opens: string; size: string; links: { href: string; label: string; floor?: string }[] }[] = [];
  // Every row links straight into its floor, so a newcomer on any track can open it from here.
  const first = (f: SideFloorSummary) => (f.tickets[0] ? `/ticket/${f.tickets[0].id}/` : null);
  for (const f of sideFloors) {
    if (modules.includes(f)) continue;
    rows.push({ id: f.id, icon: sideFloorIcon(f.id), name: f.label, inside: SIDE_PREVIEW[f.id] ?? "", opens: "Open now.", size: `${f.tickets.length} tickets`, links: first(f) ? [{ href: first(f)!, label: "Start" }] : [] });
  }
  if (modules.length > 0) {
    const n = modules.reduce((sum, m) => sum + m.tickets.length, 0);
    rows.push({
      id: "manipulators",
      icon: sideFloorIcon(modules[0].id),
      name: modules.length > 1 ? `Manipulators, modules 1 to ${modules.length}` : modules[0].label,
      inside: "A real robot arm (the UR7e) in a 3D viewer: rotations, forward and inverse kinematics, Jacobians, trajectories, dynamics, control, grasping, planning, cameras, how to talk to a real one, how to teach one by showing, how to see in depth, how to work next to people, and what a spare joint is good for. Deep lessons with the maths step by step.",
      opens: modules.length > 1 ? "Open now. Module 1 first is the suggested order." : "Open now.",
      size: `${n} tickets`,
      links: modules.flatMap((m, i) => (first(m) ? [{ href: first(m)!, label: `Module ${i + 1}`, floor: m.id }] : [])),
    });
  }
  if (bounties.length > 0) {
    rows.push({
      id: "bounty",
      icon: "posted",
      name: "Bug Bounty",
      inside: "Short mystery bugs from all over Grabby's code. No lesson and no label: part of the job is working out what kind of bug it is.",
      opens: "Open now. Each card names the ticket that teaches what it needs.",
      size: `${bounties.length} bounties`,
      links: [{ href: `/ticket/${bounties[0].id}/`, label: "First bounty" }],
    });
  }
  return (
    <ul className="mt-4 divide-y divide-rule overflow-hidden rounded-xl border border-rule" data-testid="locked-side-floors">
      {rows.map((r) => (
        <li key={r.id} className={`grid gap-x-4 gap-y-1 px-4 py-4 sm:px-5 ${r.id === "manipulators" ? "" : "sm:grid-cols-[minmax(0,1fr)_auto]"}`} data-testid={`locked-floor-${r.id}`} data-state="open">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold text-slate-100">
              <Icon name={r.icon} className="mr-2 h-5 w-5 text-slate-300" />
              {r.name}
            </h3>
            <p className="mt-1 max-w-prose text-[15px] text-slate-300">{r.inside}</p>
            {/* The modules as a wall of drawings: one look says what each is about. */}
            {r.id === "manipulators" && r.links.length > 1 ? (
              <ul className="mt-4 grid grid-cols-3 gap-2 lg:grid-cols-5">
                {r.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} data-testid={`side-floor-link-${r.id}`} className="block h-full rounded-md border border-rule p-2 sm:p-3 hover:border-slate-500 hover:bg-panel">
                      <StopArt id={artOf(l.floor!) ?? ""} className="w-full" />
                      <span className="mt-2 block text-sm text-slate-300">{l.label}</span>
                      <span className="block text-[13px] leading-snug font-semibold hyphens-auto text-ink sm:text-[15px]">{moduleSubject(l.floor!)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : r.links.length > 0 && (
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {r.links.map((l) => (
                  <Link key={l.href} href={l.href} data-testid={`side-floor-link-${r.id}`} className="py-1 text-sm font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
                    {l.label}
                  </Link>
                ))}
              </p>
            )}
          </div>
          <div className={r.id === "manipulators" ? "mt-2 text-sm" : "text-sm sm:text-right"}>
            <p className="font-semibold text-slate-100">
              <Icon name="unlock" className="mr-1" />
              {r.opens}
            </p>
            <p className="text-slate-300">{r.size}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** A section heading, with the quiet track link on the right of the first section. */
function SectionHead({ id, title, link }: { id: string; title: string; link: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 id={id} className="font-display text-2xl font-bold text-ink">
        {title}
      </h2>
      {link}
    </div>
  );
}

type OpenRow = { number: number; title: string; minutes: number; type: TicketType | null; where: string };

/** Mix freely: each floor's suggested next ticket, one row each, and every ready bounty. */
function OpenNowList({
  lanes,
  ticket,
  lockedText,
  link,
}: {
  lanes: Lane[];
  ticket: (id: string) => OpenRow | null;
  lockedText: (laneId: string) => { name: string; text: string } | null;
  link: ReactNode;
}) {
  const { open, locked } = openNow(lanes);
  const lockedRows = locked.flatMap((id) => {
    const row = lockedText(id);
    return row ? [{ id, ...row }] : [];
  });
  return (
    <section aria-labelledby="open-now-title" data-testid="open-now">
      <SectionHead id="open-now-title" title="Open now" link={link} />
      <p className="mt-1 max-w-prose text-slate-300">The suggested next ticket on each floor, and every bounty you are ready for. Everything else is open too: pick any.</p>
      <ul className="mt-4 divide-y divide-rule overflow-hidden rounded-xl border border-rule">
        {open.map(({ ticketId }) => {
          const t = ticket(ticketId);
          if (!t) return null;
          return (
            <li key={ticketId}>
              <Link href={`/ticket/${ticketId}`} data-testid={`open-now-${ticketId}`} className="flex min-h-11 flex-wrap items-baseline gap-x-3 gap-y-0.5 px-4 py-3 hover:bg-slate-800 sm:px-5">
                <span className="font-mono text-sm font-bold text-slate-300">#{t.number}</span>
                <span className="min-w-0 flex-1 font-semibold text-ink">{t.title}</span>
                <span className="text-sm text-slate-300">
                  {t.type && <Icon name={TICKET_TYPE[t.type].icon} className="mr-1" />}
                  {t.where}, about {t.minutes} min
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {lockedRows.length > 0 && (
        <>
          <h3 className="mt-5 font-display text-lg font-bold text-ink">Not open yet</h3>
          <ul className="mt-2 space-y-1.5 text-[15px]" data-testid="open-now-locked">
            {lockedRows.map((r) => (
              <li key={r.id} data-testid={`open-now-locked-${r.id}`} className="text-slate-300">
                <Icon name="lock" className="mr-1.5" />
                <span className="font-semibold text-slate-100">{r.name}.</span> {r.text}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/** Earned badges, plus the next few to aim for. Before the first badge it's a compact teaser. */
function Badges({ ctx, foldUpNext = false }: { ctx: BadgeContext; foldUpNext?: boolean }) {
  const earned = BADGES.filter((b) => b.earned(ctx));
  const locked = BADGES.filter((b) => !b.earned(ctx));
  const upNext = locked.slice(0, 3);
  return (
    <section className="lg:pt-5" data-testid="badges">
      <h3 className="font-display text-lg font-bold text-ink">
        {earned.length === 0 ? "Badges you can earn" : `Badges, ${earned.length} of ${BADGES.length}`}
      </h3>
      {earned.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Earned badges">
          {earned.map((b) => (
            <li key={b.id} title={b.description} className="rounded-md border border-slate-600 px-2.5 py-1 text-sm font-semibold text-ink">
              <Icon name={b.icon} className="mr-1.5" />
              {b.title}
            </li>
          ))}
        </ul>
      )}
      {upNext.length > 0 && foldUpNext && (
        <details className="mt-3" data-testid="badges-up-next">
          <summary className="min-h-8 cursor-pointer py-1 text-sm font-semibold text-slate-200">
            {earned.length === 0 ? `Your first ${upNext.length} to earn` : `${upNext.length} up next`}, {locked.length} still to earn
          </summary>
          <BadgeList badges={upNext} />
        </details>
      )}
      {upNext.length > 0 && !foldUpNext && (
        <>
          <h4 className="mt-4 text-sm font-semibold text-slate-200">{earned.length === 0 ? "Your first ones" : "Up next"}</h4>
          <BadgeList badges={upNext} />
          {locked.length > upNext.length && <p className="mt-3 text-sm text-slate-300">+{locked.length - upNext.length} more to discover as you play.</p>}
        </>
      )}
    </section>
  );
}

function BadgeList({ badges }: { badges: typeof BADGES }) {
  return (
          <ul className="mt-2 space-y-2">
            {badges.map((b) => (
              <li key={b.id} className="flex items-start gap-3">
                <Icon name={b.icon} className="mt-0.5 h-5 w-5 text-slate-300" />
                <div>
                  <div className="text-sm font-semibold text-ink">{b.title}</div>
                  <div className="text-sm text-slate-300">{b.description}</div>
                </div>
              </li>
            ))}
          </ul>
  );
}

/** The office leaderboard widget. Labelled as a practice board with made-up teammates. */
function MiniLeaderboard({ board, myPlace, playerName, rows }: { board: ReturnType<typeof leaderboard>; myPlace: number; playerName: string; rows: number }) {
  // The top `rows`, and your own row if it is below them.
  const shown = board.map((p, i) => ({ p, i })).filter(({ p, i }) => i < rows || p.isYou);
  return (
    <section className="rounded-xl border border-rule bg-panel p-5" data-testid="mini-leaderboard">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-lg font-bold text-ink">Office leaderboard</h3>
        <Link href="/leaderboard" className="py-1 text-sm font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
          See all
        </Link>
      </div>
      <p className="mt-1 text-sm text-slate-300" data-testid="fictional-note">
        {FICTIONAL_NOTE}
      </p>
      {myPlace > 0 && <p className="mt-2 text-sm font-semibold text-ink">You&apos;re #{myPlace} of {board.length}.</p>}
      <ol className="mt-3 space-y-1">
        {shown.map(({ p, i }) => (
          <li key={p.name + p.role} className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm ${p.isYou ? "bg-signal/15 font-semibold text-ink" : "text-slate-200"}`}>
            <span className="w-4 text-slate-300 tabular-nums">{i + 1}</span>
            <NameTag name={boardName(p, playerName)} byte={p.byte} you={p.isYou} size="sm" />
            <span className="min-w-0 flex-1 truncate" data-testid="board-name">{boardName(p, playerName)}</span>
            <span className="tabular-nums">{p.xp}</span>
          </li>
        ))}
      </ol>
      <NameEditor name={playerName} />
    </section>
  );
}

function NameEditor({ name }: { name: string }) {
  const [value, setValue] = useState("");
  return (
    <form
      className="mt-4 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        actions.setName(value);
        setValue("");
      }}
    >
      <label className="sr-only" htmlFor="board-name">
        Your name on the board
      </label>
      <input
        id="board-name"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={name === "You" ? "Your name on the board" : `Rename (${name})`}
        maxLength={24}
        className="min-h-10 min-w-0 flex-1 rounded-lg border border-slate-600 bg-page px-3 py-1.5 text-sm text-ink placeholder:text-slate-300"
      />
      <button className="min-h-10 rounded-lg border border-slate-600 px-3 py-1.5 text-sm font-semibold text-ink hover:bg-slate-800">Save</button>
    </form>
  );
}
