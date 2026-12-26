"use client";
// One office floor (= one season) as a row of the building directory. The floor
// you're working on opens into a small sprint board: Up next, Backlog, Merged.
// Long lists fold (the backlog after 4, merged tickets into one line), so the home
// screen stays short for a learner who has merged dozens of tickets (audit flaw 8).
// Rooms stay in the DOM either way (hidden), so their state (data-state) is always readable.
import Link from "next/link";
import { useState, type ReactNode } from "react";
import Markdown from "./Markdown";
import { conceptLabel } from "@/lib/content/concepts";
import type { TicketType } from "@/lib/content/types";
import type { SeasonSummary, TicketSummary } from "./HQ";
import type { IconName } from "@/lib/icons";
import StopArt from "./arms/StopArt";
import Icon from "./icons/Icon";

/** Each ticket type's drawn icon (components/icons) and its name. */
export const TICKET_TYPE: Record<TicketType, { icon: IconName; label: string }> = {
  bug: { icon: "bug", label: "Bug fix" },
  feature: { icon: "ladle", label: "Feature" },
  incident: { icon: "pager", label: "Incident" },
  review: { icon: "spoon", label: "Code review" },
  read: { icon: "recipe", label: "Read the code" },
};

/** "later": open now, but further down the suggested order (listed in the floor's backlog). */
export type RoomState = "done" | "open" | "later" | "locked";
export type Room = {
  ticket: TicketSummary;
  state: RoomState;
  xp: number;
  quizWaiting: boolean;
  fresh?: "merged" | "unlocked";
};

type Props = {
  floor: number;
  season: SeasonSummary;
  rooms: Room[];
  floorOpen: boolean;
  expanded: boolean;
  onToggle: () => void;
  /** The floor that must be finished first (default: the one below). */
  gateFloor?: number;
  /** Extra links next to the review link (e.g. the certificate). */
  extra?: ReactNode;
  /** A side floor's name instead of "Floor N" and the season title, e.g. "Robotics Lab". */
  label?: string;
  /** A side floor's mark on its floor plate (the story floors show their number). */
  plateIcon?: IconName;
  /** Its drawing (components/arms/StopArt.tsx), in place of the plate from tablets up. */
  art?: string;
  /** What the floor is about, after its label, e.g. "Forward kinematics". */
  subject?: string;
  /** What opens the floor, instead of "Floor <gateFloor>", e.g. "Floor 1". */
  gateText?: string;
  /** data-testid prefix of its rooms instead of room-<id> (e.g. "lab-room"). */
  roomPrefix?: string;
  /** Link Maya's performance review once the floor is done (default true; side floors have none). */
  hasReview?: boolean;
  /** data-testid instead of floor-<n>. */
  testId?: string;
  /** One line on what's inside, shown on the folded row while the floor is locked. */
  preview?: string;
  /** Phone home: the next ticket is a plain row (the Today slip above already features it), and fewer backlog rows show. */
  compact?: boolean;
};

const BACKLOG_SHOWN = 4;

export default function FloorBoard({ floor, season, rooms, floorOpen, expanded, onToggle, gateFloor = floor - 1, extra, label, plateIcon, art, subject, gateText, testId, roomPrefix, hasReview = true, preview, compact = false }: Props) {
  // The final exam (season.yaml `final: true`) is shown as "Final exam", not a numbered floor.
  const exam = season.final;
  const done = rooms.filter((r) => r.state === "done");
  const next = rooms.filter((r) => r.state === "open");
  const backlog = rooms.filter((r) => r.state === "later" || r.state === "locked");
  const allDone = done.length === rooms.length;
  const boardId = `${testId ?? `floor-${floor}`}-board`;
  const gate = gateText ?? `Floor ${gateFloor}`;
  const status = allDone ? (
    <>
      <Icon name="spike" className="mr-1" />
      {done.length}/{rooms.length} merged
    </>
  ) : !floorOpen ? (
    <>
      <Icon name="lock" className="mr-1" />
      {rooms.length} tickets. Opens after {gate}.
    </>
  ) : (
    `${done.length}/${rooms.length} merged`
  );
  const [moreBacklog, setMoreBacklog] = useState(false);
  const shownBacklog = moreBacklog ? backlog : backlog.slice(0, compact ? 2 : BACKLOG_SHOWN);
  const hiddenBacklog = backlog.slice(shownBacklog.length);
  // Merged rooms fold into one line unless there are only a few, or one was merged since the last visit.
  const mergedOpenAtStart = done.length <= 3 || done.some((r) => r.fresh);

  return (
    <section
      data-testid={testId ?? (exam ? "final-exam" : `floor-${floor}`)}
      data-state={floorOpen ? "open" : "locked"}
      data-expanded={expanded}
      className={expanded ? "bg-panel px-4 py-4 sm:px-5" : "px-4 py-3 sm:px-5"}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="min-w-0 flex-1 basis-full sm:basis-auto">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-controls={boardId}
            className="flex min-h-10 w-full items-center gap-3 rounded-md text-left"
          >
            {art && <StopArt id={art} className="my-0.5 hidden w-[4.5rem] shrink-0 sm:block" />}
            <FloorPlate open={floorOpen} className={art ? "sm:hidden" : ""}>
              {plateIcon ? <Icon name={plateIcon} className="h-5 w-5" /> : exam ? <Icon name="stamp" className="h-5 w-5" /> : floor}
            </FloorPlate>
            <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <span className={`font-display font-bold sm:text-lg ${floorOpen ? "text-ink" : "text-slate-200"}`}>
                {subject ? <><span className="font-normal text-slate-300">{label}</span> {subject}</> : label ?? (exam ? <>Final exam: {season.title}</> : <><span className="sr-only">Floor {floor}: </span>{season.title}</>)}
              </span>
              <span className={`text-sm ${allDone ? "text-pass" : "text-slate-300"}`}>{status}</span>
            </span>
            <span aria-hidden className="chevron text-slate-300" />
          </button>
        </h2>
        {allDone && hasReview && (
          <Link href={`/review/${season.id}`} data-testid={`review-link-${season.id}`} className="py-1 text-sm font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
            Your performance review
          </Link>
        )}
        {extra}
      </div>
      {!expanded && !floorOpen && preview && <p className="mt-0.5 max-w-3xl sm:ml-12 text-sm text-slate-300" data-testid="floor-preview">{preview}</p>}

      <div id={boardId} hidden={!expanded}>
        {done.length === 0 ? (
          <Markdown text={season.intro} className="mt-2 max-w-3xl text-sm text-slate-300" />
        ) : (
          // Once you've started a floor, its intro folds away (you've read it).
          <details className="mt-1">
            <summary className="min-h-8 cursor-pointer py-1 text-sm text-slate-300">About this floor</summary>
            <Markdown text={season.intro} className="max-w-3xl text-sm text-slate-300" />
          </details>
        )}
        {floorOpen && (
          <div
            className="mt-3 h-1.5 max-w-md overflow-hidden rounded-full bg-slate-800"
            role="progressbar"
            aria-label={`${label ?? `Floor ${floor}`} progress`}
            aria-valuemin={0}
            aria-valuemax={rooms.length}
            aria-valuenow={done.length}
          >
            <div className="h-full rounded-full bg-pass" style={{ width: `${(done.length / rooms.length) * 100}%` }} />
          </div>
        )}
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)]" data-testid="office-map">
          <Lane title="Up next">
            {next.length > 0 ? (
              <ol className="space-y-2">{next.map((r) => <RoomRow key={r.ticket.id} room={r} big={!compact} exam={exam} prefix={roomPrefix} />)}</ol>
            ) : allDone ? (
              <Empty>Floor complete. Every ticket merged.</Empty>
            ) : (
              <Empty>
                <Icon name="lock" className="mr-1" />
                Opens when you finish {gate}.
              </Empty>
            )}
          </Lane>
          <Lane title="Backlog" count={backlog.length}>
            {backlog.length === 0 ? (
              <Empty>Nothing waiting on this floor.</Empty>
            ) : (
              <>
                <ol className="space-y-1.5">
                  {backlog.map((r) => (
                    <RoomRow key={r.ticket.id} room={r} exam={exam} prefix={roomPrefix} hidden={!shownBacklog.includes(r)} />
                  ))}
                </ol>
                {(hiddenBacklog.length > 0 || moreBacklog) && backlog.length > BACKLOG_SHOWN && (
                  <button type="button" onClick={() => setMoreBacklog((v) => !v)} aria-expanded={moreBacklog} className="mt-1.5 min-h-8 text-sm font-semibold text-slate-200 underline underline-offset-4 hover:text-ink">
                    {moreBacklog ? "Show fewer" : `Show ${hiddenBacklog.length} more`}
                  </button>
                )}
              </>
            )}
          </Lane>
          <Lane title="Merged" count={done.length}>
            {done.length === 0 ? (
              <Empty>Tickets you merge land here.</Empty>
            ) : (
              <details open={mergedOpenAtStart} className="group">
                <summary className="min-h-8 cursor-pointer py-1 text-sm font-semibold text-slate-200 group-open:mb-1.5">
                  {done.length} merged, +{done.reduce((n, r) => n + r.xp, 0)} XP
                </summary>
                <ol className="space-y-1.5">{done.map((r) => <RoomRow key={r.ticket.id} room={r} exam={exam} prefix={roomPrefix} />)}</ol>
              </details>
            )}
          </Lane>
        </div>
      </div>
    </section>
  );
}

function Lane({ title, count, children }: { title: string; count?: number; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-200">
        {title}
        {count !== undefined && <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-200 tabular-nums">{count}</span>}
      </h3>
      {children}
    </div>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border border-dashed border-slate-700 px-3 py-4 text-sm text-slate-300">{children}</p>;
}

function RoomRow({ room, big = false, exam = false, prefix, hidden = false }: { room: Room; big?: boolean; exam?: boolean; prefix?: string; hidden?: boolean }) {
  // Exam rooms name no concept (that would be a hint).
  const idea = exam ? "No hints, no lesson" : conceptLabel(room.ticket.newConcept);
  const { ticket: t, state, fresh } = room;
  const type = TICKET_TYPE[t.type];
  const stateText = state === "done" ? "Merged" : state === "open" ? "Up next" : state === "later" ? "Open, later in the suggested order" : "Locked";

  const body = big ? (
    <div className="relative border-l-4 border-signal py-2 pr-2 pl-4 transition-colors hover:bg-slate-800/40">
      <div className="flex items-center justify-between gap-2 text-sm text-slate-200">
        <span>
          <Icon name={type.icon} className="mr-1" />
          {type.label}
        </span>
        <span>About {t.estimatedMinutes} min</span>
      </div>
      <div className="mt-2 font-display text-lg leading-snug font-bold text-ink">
        <span className="font-mono text-slate-300">#{t.number}</span> {t.title}
      </div>
      <div className="mt-1 text-sm text-slate-300">{exam ? idea : `New idea: ${idea}`}</div>
      <span className="mt-3 inline-block rounded-md border border-ink/70 px-3 py-1.5 text-sm font-semibold text-ink">Open ticket</span>
      <span className="sr-only"> ({stateText})</span>
    </div>
  ) : (
    <div
      className={`relative flex items-center gap-3 rounded-md px-2.5 py-2 ${
        state === "done" ? "bg-pass/10 hover:bg-pass/15" : "bg-slate-950/40"
      }`}
    >
      <Icon name={type.icon} className="h-5 w-5 text-slate-300" />
      <div className="min-w-0 flex-1">
        <div className={`text-sm leading-snug font-semibold ${state === "done" ? "text-ink" : "text-slate-200"}`}>
          <span className="text-slate-300">#{t.number}</span> {t.title}
        </div>
        <div className="mt-0.5 text-xs text-slate-300">
          {type.label}, {idea}
          {state === "done" ? (
            <span className="text-pass">, +{room.xp} XP{room.quizWaiting ? ", quiz waiting" : ""}</span>
          ) : (
            <>, about {t.estimatedMinutes} min</>
          )}
        </div>
      </div>
      {(state === "done" || state === "locked") && <Icon name={state === "done" ? "spike" : "lock"} className={`h-5 w-5 ${state === "done" ? "text-pass" : "text-slate-300"}`} />}
      <span className="sr-only">({stateText})</span>
    </div>
  );

  return (
    <li data-testid={`${prefix ?? (exam ? "exam-room" : "room")}-${t.id}`} data-state={state} data-fresh={fresh} className="relative" hidden={hidden}>
      {state === "locked" ? body : <Link href={`/ticket/${t.id}`} className="block rounded-lg">{body}</Link>}
      {fresh && <RoomFlourish change={fresh} />}
    </li>
  );
}

/** One-time mark on a room that changed since the last visit: a MERGED stamp, or a "New" tag. */
function RoomFlourish({ change }: { change: "merged" | "unlocked" }) {
  if (change === "merged") {
    return (
      <span className="room-stamp pointer-events-none absolute top-1 right-10 rounded-sm border-2 border-pass bg-page/80 px-1.5 py-0.5 font-display text-[11px] font-black text-pass">
        MERGED<span className="sr-only"> since your last visit</span>
      </span>
    );
  }
  return (
    <span className="pointer-events-none absolute -top-2 right-2 rounded-sm border border-slate-500 bg-page px-1.5 py-0.5 text-[11px] font-semibold text-ink">
      <Icon name="unlock" className="mr-0.5" />
      New<span className="sr-only">: unlocked since your last visit</span>
    </span>
  );
}

/** The floor's sign in the building directory, like a lift button: its number, or a side floor's mark. */
function FloorPlate({ open, className = "", children }: { open: boolean; className?: string; children: ReactNode }) {
  return (
    <span
      aria-hidden
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-md border-2 font-display text-lg font-bold tabular-nums ${className} ${
        open ? "border-ink text-ink" : "border-slate-600 text-slate-300"
      }`}
    >
      {children}
    </span>
  );
}

/** A side floor's mark: Grabby's gripper for the Robotics Lab (s40), the jointed arm for the manipulator modules. */
export function sideFloorIcon(seasonId: string): IconName {
  if (seasonId === "s39") return "book"; // Python for Robotics: the lessons before the lab
  if (seasonId === "s38") return "pencil"; // Maths for robot arms: the sums before Module 1
  if (seasonId === "s49") return "pencil"; // Exam practice: pen-and-paper walkthroughs
  return seasonId === "s40" ? "gripper" : "arm";
}
