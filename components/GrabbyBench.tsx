"use client";
// Grabby on the bench: a small drawing of the packing arm that acts out your last run.
// All green: it picks the box up and packs it on the tray. Some checks red: it reaches,
// fumbles and comes back empty. Running: it waits, LED blinking. The point is that a
// fix *does* something you can see, not only a counter going up.
// Original geometry (a two-link arm on a base), no vendor shapes. Decorative: the
// caption under it says the same in words, and screen readers already hear the run
// result from the workspace's live region, so the drawing is aria-hidden.
// With reduced motion every state is a still pose.
import { useReducedMotion } from "@/lib/useReducedMotion";

export type BenchState = "idle" | "running" | "pass" | "fail";

type Props = {
  state: BenchState;
  /** How many checks there are (the pass caption names them). */
  total?: number;
  /** Home page: play the packing loop forever (still with reduced motion). */
  demo?: boolean;
  /** Changes on every run, so the animation plays again. */
  runKey?: number;
  className?: string;
};

export function benchCaption(state: BenchState, total = 0, demo = false): string {
  if (demo) return "Grabby packs a box every time your code passes its checks.";
  switch (state) {
    case "running":
      return "Grabby is trying your code…";
    case "pass":
      return total > 0 ? `Box packed. All ${total} checks pass.` : "Box packed.";
    case "fail":
      return "Grabby fumbled the box. Fix the first red check below and run again.";
    default:
      return "Grabby is waiting for your fix. Press Run tests to see what it does.";
  }
}

const LED: Record<BenchState, string> = {
  idle: "var(--dj-muted)",
  running: "var(--dj-signal)",
  pass: "var(--dj-pass)",
  fail: "var(--dj-fail)",
};

export default function GrabbyBench({ state, total = 0, demo = false, runKey = 0, className = "" }: Props) {
  const reduced = useReducedMotion();
  const play = demo ? "demo" : state;
  // Still poses: where things end up.
  const packed = demo || state === "pass";
  const motion = reduced ? "" : ` gb-${play}`;

  return (
    <figure className={`gb flex items-center gap-3 ${className}`} data-testid="grabby-bench" data-state={demo ? "demo" : state}>
      <svg key={`${play}-${runKey}`} viewBox="0 0 240 118" className={`h-20 w-auto shrink-0 sm:h-24${motion}`} aria-hidden focusable="false">
        {/* floor */}
        <line x1="8" y1="110" x2="232" y2="110" stroke="var(--dj-rule)" strokeWidth="3" strokeLinecap="round" />
        {/* the pickup spot and the tray */}
        <rect x="30" y="107" width="40" height="3" rx="1.5" fill="var(--dj-rule)" />
        <path d="M168 98 v10 h44 v-10" fill="none" stroke="var(--dj-muted)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {/* the box waiting to be picked (gone once it is packed) */}
        <rect className="gb-box-pick" x="41" y="91" width="18" height="16" rx="2" fill="var(--dj-signal)" opacity={packed && reduced ? 0 : 1} />
        {/* the box on the tray */}
        <rect className="gb-box-tray" x="181" y="90" width="18" height="16" rx="2" fill="var(--dj-signal)" opacity={packed ? 1 : 0} />
        {/* base, with its status light */}
        <rect x="102" y="90" width="36" height="20" rx="4" fill="var(--dj-panel)" stroke="var(--dj-muted)" strokeWidth="2.5" />
        <circle className="gb-led" cx="120" cy="100" r="3.5" fill={LED[demo ? "pass" : state]} />
        {/* the arm: shoulder at (120, 88), elbow at (120, 50), wrist at (120, 18) */}
        <g className="gb-shoulder">
          <line x1="120" y1="88" x2="120" y2="50" stroke="var(--dj-ink)" strokeWidth="7" strokeLinecap="round" />
          <circle cx="120" cy="88" r="6" fill="var(--dj-panel)" stroke="var(--dj-ink)" strokeWidth="2.5" />
          <g className="gb-elbow">
            <line x1="120" y1="50" x2="120" y2="20" stroke="var(--dj-ink)" strokeWidth="6" strokeLinecap="round" />
            <circle cx="120" cy="50" r="5" fill="var(--dj-panel)" stroke="var(--dj-ink)" strokeWidth="2.5" />
            {/* gripper fingers */}
            <path d="M113 20 h14 M113 20 v-7 M127 20 v-7" fill="none" stroke="var(--dj-ink)" strokeWidth="3" strokeLinecap="round" />
            {/* the box while it is carried */}
            <rect className="gb-box-carry" x="111" y="1" width="18" height="14" rx="2" fill="var(--dj-signal)" opacity="0" />
          </g>
        </g>
      </svg>
      <figcaption className="text-sm text-slate-300" data-testid="grabby-caption">
        {benchCaption(state, total, demo)}
      </figcaption>
    </figure>
  );
}
