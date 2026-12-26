"use client";
// The arm on the home page: point anywhere and it reaches for it. That is Module 4 (inverse
// kinematics) in one gesture, before a word of it. The readout under it is the real answer:
// the two joint angles, or that the point is out of reach.
// Same drawing as Grabby's bench. A joint moves a share of what is left on every frame, and
// the loop stops as soon as the arm is there. With reduced motion it goes straight to the pose.
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

const W = 520;
const H = 230;
const BASE = { x: 215, y: 172 };
const UPPER = 84;
const FORE = 74;
const FLOOR = 206;
const REST = { x: 326, y: 98 };

type Pose = { q1: number; q2: number };
type Goal = { x: number; y: number };
const DEG = 180 / Math.PI;

/** Elbow-up joint angles that put the hand on `g`, or as near to it as the arm can get. */
function solve(g: Goal): Pose & { reached: boolean } {
  const dx = g.x - BASE.x;
  const dy = BASE.y - g.y;
  const r = Math.hypot(dx, dy);
  const near = Math.min(UPPER + FORE - 0.01, Math.max(UPPER - FORE + 0.01, r));
  const side = dx >= 0 ? -1 : 1;
  const q2 = side * Math.acos((near * near - UPPER * UPPER - FORE * FORE) / (2 * UPPER * FORE));
  const q1 = Math.atan2(dy, dx) - Math.atan2(FORE * Math.sin(q2), UPPER + FORE * Math.cos(q2));
  return { q1, q2, reached: Math.abs(near - r) < 0.5 };
}
/** The shorter way round from one angle to another. */
const turn = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const show = (rad: number) => `${Math.round(Math.atan2(Math.sin(rad), Math.cos(rad)) * DEG)}°`.replace("-", "−");

export default function ReachArm({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  const [goal, setGoal] = useState<Goal>(REST);
  const [pose, setPose] = useState<Pose>(() => solve(REST));
  const poseRef = useRef(pose);
  const frame = useRef(0);
  const answer = solve(goal);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const reachFor = useCallback(
    (g: Goal) => {
      setGoal(g);
      const to = solve(g);
      cancelAnimationFrame(frame.current);
      let last = performance.now();
      const step = (now: number) => {
        const p = poseRef.current;
        // The same speed on every screen: the share depends on the time since the last frame.
        const share = reduced ? 1 : 1 - Math.exp(-(now - last) / 90);
        last = now;
        const d1 = turn(p.q1, to.q1);
        const d2 = to.q2 - p.q2;
        const there = Math.abs(d1) + Math.abs(d2) < 0.004;
        poseRef.current = there ? to : { q1: p.q1 + d1 * share, q2: p.q2 + d2 * share };
        setPose(poseRef.current);
        if (!there) frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    },
    [reduced],
  );

  const onPoint = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    reachFor({ x: ((e.clientX - box.left) / box.width) * W, y: Math.min(FLOOR - 8, ((e.clientY - box.top) / box.height) * H) });
  };

  const elbow = { x: BASE.x + UPPER * Math.cos(pose.q1), y: BASE.y - UPPER * Math.sin(pose.q1) };
  const heading = pose.q1 + pose.q2;
  const tip = { x: elbow.x + FORE * Math.cos(heading), y: elbow.y - FORE * Math.sin(heading) };
  const reachArc = UPPER + FORE;
  const lowest = Math.asin((FLOOR - BASE.y) / reachArc);
  const arcX = reachArc * Math.cos(lowest);

  return (
    <figure className={`iso ${className}`} data-testid="reach-arm">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full cursor-crosshair" onPointerMove={onPoint} onPointerDown={onPoint} aria-hidden focusable="false">
        <rect width={W} height={H} fill="transparent" />
        {/* everywhere the hand can get to */}
        <path d={`M${BASE.x - arcX} ${FLOOR}A${reachArc} ${reachArc} 0 1 1 ${BASE.x + arcX} ${FLOOR}Z`} fill="var(--dj-panel)" stroke="var(--dj-rule-2)" strokeWidth="1.5" strokeDasharray="2 6" strokeLinecap="round" />
        <path d={`M6 ${FLOOR}H${W - 6}`} stroke="var(--dj-rule-2)" strokeWidth="2.5" strokeLinecap="round" />
        {/* what it is reaching for */}
        <circle cx={goal.x} cy={goal.y} r="13" fill="none" stroke={answer.reached ? "var(--iso-ellipse)" : "var(--dj-fail)"} strokeWidth="2" strokeDasharray={answer.reached ? undefined : "4 5"} />
        {/* the arm */}
        <path d={`M${BASE.x - 24} ${FLOOR}L${BASE.x - 15} ${BASE.y}H${BASE.x + 15}L${BASE.x + 24} ${FLOOR}Z`} fill="var(--dj-page)" stroke="var(--dj-ink)" strokeWidth="3" strokeLinejoin="round" />
        <path d={`M${BASE.x} ${BASE.y}L${elbow.x} ${elbow.y}`} stroke="var(--dj-ink)" strokeWidth="13" strokeLinecap="round" />
        <path d={`M${elbow.x} ${elbow.y}L${tip.x} ${tip.y}`} stroke="var(--dj-ink)" strokeWidth="9" strokeLinecap="round" />
        <circle cx={BASE.x} cy={BASE.y} r="12" fill="var(--dj-page)" stroke="var(--dj-ink)" strokeWidth="3.5" />
        <circle cx={elbow.x} cy={elbow.y} r="9" fill="var(--dj-page)" stroke="var(--dj-ink)" strokeWidth="3.5" />
        <circle cx={tip.x} cy={tip.y} r="6.5" fill="var(--iso-ellipse)" stroke="var(--dj-page)" strokeWidth="2.5" />
      </svg>
      <figcaption className="mt-2 flex flex-wrap justify-between gap-x-5 gap-y-1 text-sm text-slate-300">
        <span>Point anywhere and it reaches.</span>
        <span className="num" data-testid="reach-arm-answer">
          {answer.reached ? `Shoulder ${show(answer.q1)}, elbow ${show(answer.q2)}` : "Out of reach"}
        </span>
      </figcaption>
    </figure>
  );
}
