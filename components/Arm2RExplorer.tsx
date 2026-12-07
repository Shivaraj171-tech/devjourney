"use client";
// A 2R arm the learner moves by hand, drawn as a small isometric instrument in the
// style of the Anatomy kit (lib/lab/iso.ts, MIT). Drag the tool tip, use the two
// sliders, or pick a pose; the Jacobian's columns, the velocity ellipse, det J and
// the readout all come from lib/lab/arm2r.ts, so the picture and the numbers agree.
// Motion is a calm exponential follow; with reduced motion the arm jumps to the pose.
import { useEffect, useId, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  conditionOf,
  deg,
  det2,
  fk,
  followAngles,
  followShare,
  ik,
  jacobian,
  rad,
  singularValues,
  velocityEllipse,
  wrap,
  type Arm2R,
  type M2,
  type V2,
} from "@/lib/lab/arm2r";
import {
  cameraOf,
  circleRing,
  cylinder,
  depthOf,
  extrude,
  fitProjection,
  iso,
  knurl,
  onTop,
  pathOf,
  radialTicks,
  roundedPlan,
  topTicks,
  type Plane,
  type Point3,
  type Projection,
  type SolidPaths,
} from "@/lib/lab/iso";
import type { Explore2RItem } from "@/lib/lab/viz";
import { useReducedMotion } from "@/lib/useReducedMotion";

const W = 640;
const H = 330;
const TAU_S = 0.12; // follow time constant: calm, never springy

// Heights (m) of the parts, bottom to top.
const PLATE = 0.05;
const BASE_TOP = 0.15;
const LINK1: [number, number] = [0.15, 0.2];
const SPACER: [number, number] = [0.2, 0.225];
const LINK2: [number, number] = [0.225, 0.265];
const CAP_TOP = 0.285;
const PIN_BOTTOM = 0.07;
const MARGIN = 0.1; // plate beyond the arm's reach

/** World (x, y, z) to the kit's frame. The kit's floor is mirrored, so flip y: then x turns into y counter-clockwise, seen from above, as in the course. */
const K = ([x, y, z]: Point3): Point3 => [x, -y, z];
const KP = ([x, y]: V2): Plane => [x, -y];
const ringK = (pts: V2[]) => pts.map(KP);
const floor = (pts: V2[], z: number, proj: Projection, closed = false) => onTop(ringK(pts), z, proj, closed);

/** A link seen from above: a stadium from a to b, half-width r. */
function stadium(a: V2, b: V2, r: number, steps = 10): V2[] {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const out: V2[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = t - Math.PI / 2 + (Math.PI * i) / steps;
    out.push([b[0] + r * Math.cos(u), b[1] + r * Math.sin(u)]);
  }
  for (let i = 0; i <= steps; i++) {
    const u = t + Math.PI / 2 + (Math.PI * i) / steps;
    out.push([a[0] + r * Math.cos(u), a[1] + r * Math.sin(u)]);
  }
  return out;
}

const arc = (c: V2, r: number, from: number, to: number, steps = 24): V2[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const u = from + ((to - from) * i) / steps;
    return [c[0] + r * Math.cos(u), c[1] + r * Math.sin(u)];
  });

/** An arrow on a horizontal plane: shaft plus a small open head. */
function arrow(from: V2, vec: V2, head: number): V2[][] {
  const to: V2 = [from[0] + vec[0], from[1] + vec[1]];
  const len = Math.hypot(vec[0], vec[1]);
  if (len < 1e-6) return [];
  const t = Math.atan2(vec[1], vec[0]);
  const h = Math.min(head, len * 0.5);
  const wing = (s: number): V2 => [to[0] - h * Math.cos(t + s * 0.45), to[1] - h * Math.sin(t + s * 0.45)];
  return [
    [from, to],
    [wing(1), to, wing(-1)],
  ];
}

function nearestOnSegment(a: V2, b: V2, p: V2): V2 {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2));
  return [a[0] + t * dx, a[1] + t * dy];
}

/** Screen point to the world's floor-parallel plane at height z (the inverse of iso there). */
function unproject([sx, sy]: [number, number], z: number, proj: Projection): V2 {
  const { sinA, cosA, sinE, cosE, k } = cameraOf(proj);
  const u = (sx - proj.origin[0]) / k;
  const v = ((sy - proj.origin[1]) / k + z * cosE) / sinE;
  const kx = u * sinA + v * cosA;
  const ky = -u * cosA + v * sinA;
  return [kx, -ky];
}

function Solid({ paths, tone = "hi", className }: { paths: SolidPaths; tone?: "hi" | "mid"; className?: string }) {
  return (
    <g className={className ? `iso-solid ${className}` : "iso-solid"}>
      <path className="iso-fill" d={paths.fill} />
      {paths.shades.map((d, s) => (d ? <path key={s} className="iso-shade" data-shade={s} d={d} /> : null))}
      <path className="iso-top" d={paths.top} />
      {paths.crease ? <path className="iso-line" data-tone="faint" d={paths.crease} /> : null}
      <path className="iso-line" data-tone={tone} d={paths.outline} />
    </g>
  );
}

const f3 = (v: number) => (Math.abs(v) < 5e-4 ? 0 : v).toFixed(3).replace("-", "−");
const f0 = (v: number) => Math.round(v).toString().replace("-", "−");

type Scene = {
  plate: SolidPaths;
  base: SolidPaths;
  baseKnurl: string;
  link1: SolidPaths;
  hub1: SolidPaths;
  spacer: SolidPaths;
  link2: SolidPaths;
  cap: SolidPaths;
  pin: SolidPaths;
  pinFirst: boolean;
  ellipse: string;
  col1: string;
  col2: string;
  plumb: string;
  tipDot: [number, number];
  q1Arc: string;
  q2Arc: string;
  ext: string;
  q1Label: [number, number];
  q2Label: [number, number];
};

function buildScene(arm: Arm2R, q: V2, j: M2, speed: number, proj: Projection): Scene {
  const { elbow, tip } = fk(arm, q);
  const o: V2 = [0, 0];
  const r1 = 0.058;
  const r2 = 0.046;
  const R = arm.l1 + arm.l2 + MARGIN;
  const plateRing = roundedPlan({ x: -R, y: -R, w: 2 * R, d: 2 * R, r: 0.06 });
  const ell = velocityEllipse(j, speed).map(([x, y]): V2 => [tip[0] + x, tip[1] + y]);
  const head = 0.04;
  const col = (c: 0 | 1) => arrow(tip, [j[0][c] * speed, j[1][c] * speed], head).map((p) => floor(p, 0, proj)).join("");
  const pinNear = nearestOnSegment(o, elbow, tip);
  const pinFirst = depthOf(K([tip[0], tip[1], 0.12]), proj) < depthOf(K([pinNear[0], pinNear[1], 0.14]), proj);
  const a1 = q[0];
  const a12 = q[0] + q[1];
  const q1r = 0.3;
  const q2r = 0.17;
  const mid1 = a1 / 2;
  const mid2 = a1 + q[1] / 2;
  const lab = (p: V2, z: number) => iso(K([p[0], p[1], z]), proj);
  const extLen = 0.2;
  return {
    plate: extrude(plateRing, -PLATE, PLATE, proj),
    base: cylinder(0, 0, 0.095, 0, BASE_TOP, proj, 40),
    baseKnurl: knurl(0, 0, 0.095, 0, BASE_TOP, 40, proj, 0.02),
    link1: extrude(ringK(stadium(o, elbow, r1)), LINK1[0], LINK1[1] - LINK1[0], proj),
    hub1: cylinder(0, 0, 0.04, LINK1[1], SPACER[1] - SPACER[0], proj, 28),
    spacer: cylinder(elbow[0], -elbow[1], 0.04, SPACER[0], SPACER[1] - SPACER[0], proj, 28),
    link2: extrude(ringK(stadium(elbow, tip, r2)), LINK2[0], LINK2[1] - LINK2[0], proj),
    cap: cylinder(elbow[0], -elbow[1], 0.034, LINK2[1], CAP_TOP - LINK2[1], proj, 28),
    pin: cylinder(tip[0], -tip[1], 0.017, PIN_BOTTOM, LINK2[0] - PIN_BOTTOM, proj, 20),
    pinFirst,
    ellipse: floor(ell, 0, proj, true),
    col1: col(0),
    col2: col(1),
    plumb: pathOf([iso(K([tip[0], tip[1], PIN_BOTTOM]), proj), iso(K([tip[0], tip[1], 0]), proj)]),
    tipDot: iso(K([tip[0], tip[1], 0]), proj),
    q1Arc: Math.abs(a1) > 1e-3 ? floor(arc(o, q1r, 0, a1), 0, proj) : "",
    q2Arc: Math.abs(q[1]) > 1e-3 ? floor(arc(elbow, q2r, a1, a12), LINK2[1], proj) : "",
    ext: floor([elbow, [elbow[0] + extLen * Math.cos(a1), elbow[1] + extLen * Math.sin(a1)]], LINK2[1], proj),
    q1Label: lab([(q1r + 0.07) * Math.cos(mid1), (q1r + 0.07) * Math.sin(mid1)], 0),
    q2Label: lab([elbow[0] + (q2r + 0.09) * Math.cos(mid2), elbow[1] + (q2r + 0.09) * Math.sin(mid2)], LINK2[1]),
  };
}

type Static = { plateTicks: string[]; reach: string; axes: string; axisLabels: { x: [number, number]; y: [number, number] }; protractor: string[] };

function buildStatic(arm: Arm2R, proj: Projection): Static {
  const R = arm.l1 + arm.l2 + MARGIN;
  const e = R - 0.012;
  // Rulers along the two near edges (world y = −R and x = +R), every 0.05 m, long every 0.25 m.
  const tx = topTicks(-R + 0.05, R - 0.05, 0.05, 5, e, 0, [-0.025, -0.05], proj, "x");
  const ty = topTicks(-R + 0.05, R - 0.05, 0.05, 5, e, 0, [-0.025, -0.05], proj, "y");
  const pr = radialTicks(0, 0, 0.24, 36, 9, 0, [0.015, 0.035], proj);
  const outer = arm.l1 + arm.l2;
  const inner = Math.abs(arm.l1 - arm.l2);
  const reach = floor(circleRing(0, 0, outer, 120) as V2[], 0, proj, true) + (inner > 0.01 ? floor(circleRing(0, 0, inner, 48) as V2[], 0, proj, true) : "");
  const axisEnd = R - 0.06;
  return {
    plateTicks: [tx.minor + ty.minor, tx.major + ty.major],
    reach,
    axes: floor([[0.09, 0], [axisEnd, 0]], 0, proj) + floor([[0, 0.09], [0, axisEnd]], 0, proj),
    axisLabels: { x: iso(K([axisEnd + 0.05, 0, 0]), proj), y: iso(K([0, axisEnd + 0.05, 0]), proj) },
    protractor: [pr.minor, pr.major],
  };
}

/** A spot on the floor the learner is asked to reach (position mode). */
export type Arm2RGoal = { id: string; at: V2; label: string; reached?: boolean };

type Props = {
  item: Explore2RItem;
  /** "jacobian" (default) draws J, the ellipse and det J; "position" shows only where the elbow and hand are. */
  mode?: "jacobian" | "position";
  /** When this changes, the arm moves to it (radians). */
  pose?: V2;
  /** Called with each pose the learner sets (radians). */
  onPose?: (q: V2) => void;
  /** Floor targets drawn as rings (position mode). */
  goals?: Arm2RGoal[];
};

export default function Arm2RExplorer({ item, mode = "jacobian", pose, onPose, goals = [] }: Props) {
  const positionOnly = mode === "position";
  const arm = useMemo<Arm2R>(() => ({ l1: item.lengths[0], l2: item.lengths[1] }), [item.lengths]);
  const reduced = useReducedMotion();
  const ids = useId();
  const [shown, setQ] = useState<V2>(pose ?? item.start);
  const [target, setTarget] = useState<V2>(pose ?? item.start);
  const dragging = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const proj = useMemo(() => {
    const R = arm.l1 + arm.l2 + MARGIN;
    const pts: Point3[] = [];
    for (const x of [-R, R]) for (const y of [-R, R]) for (const z of [-PLATE, 0]) pts.push(K([x, y, z]));
    // The arm never leaves its reach circle, so only that much headroom.
    const reach = arm.l1 + arm.l2;
    for (let i = 0; i < 16; i++) pts.push(K([reach * Math.cos((i * Math.PI) / 8), reach * Math.sin((i * Math.PI) / 8), CAP_TOP]));
    return fitProjection(pts, W, H, { pad: 10 });
  }, [arm]);
  const still = useMemo(() => buildStatic(arm, proj), [arm, proj]);

  // A pose from outside (a parent moving the arm) replaces the learner's.
  const poseKey = pose ? `${pose[0]},${pose[1]}` : "";
  const [seenPose, setSeenPose] = useState(poseKey);
  if (poseKey !== seenPose) {
    setSeenPose(poseKey);
    if (pose) setTarget(pose);
  }
  const onPoseRef = useRef(onPose);
  useEffect(() => {
    onPoseRef.current = onPose;
  });
  useEffect(() => {
    onPoseRef.current?.(target);
  }, [target]);

  // Calm follow towards the target; reduced motion jumps straight there.
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let done = false;
      setQ((cur) => {
        const gap = Math.abs(wrap(target[0] - cur[0])) + Math.abs(target[1] - cur[1]);
        if (gap < 1e-4) {
          done = true;
          return target;
        }
        return followAngles(cur, target, followShare(dt, TAU_S));
      });
      if (!done) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduced]);

  const q = reduced ? target : shown;
  const j = jacobian(arm, q);
  const d = det2(j);
  const [s1, s2] = singularValues(j);
  const { tip, elbow } = fk(arm, q);
  const goalRings = goals.map((g) => ({
    ...g,
    ring: floor(circleRing(g.at[0], g.at[1], 0.035, 32) as V2[], 0, proj, true),
    labelAt: iso(K([g.at[0], g.at[1] + 0.07, 0]), proj),
  }));
  const cond = conditionOf(arm, q);
  const moving = Math.abs(wrap(target[0] - q[0])) + Math.abs(target[1] - q[1]) >= 1e-4;
  const scene = buildScene(arm, q, j, item.speed, proj);

  const aim = (e: ReactPointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const box = svg.getBoundingClientRect();
    const sx = ((e.clientX - box.left) / box.width) * W;
    const sy = ((e.clientY - box.top) / box.height) * H;
    const want = unproject([sx, sy], LINK2[1], proj);
    setTarget(ik(arm, want, target[1] < 0 ? -1 : 1));
  };

  const summary = positionOnly
    ? `Arm at q1 ${f0(deg(q[0]))}°, q2 ${f0(deg(q[1]))}°. Elbow at (${f3(elbow[0])}, ${f3(elbow[1])}) m. Hand at (${f3(tip[0])}, ${f3(tip[1])}) m.`
    : `Arm at q1 ${f0(deg(q[0]))}°, q2 ${f0(deg(q[1]))}°. Tip at (${f3(tip[0])}, ${f3(tip[1])}) m. det J ${f3(d)} m². ${
    cond === "singular" ? "Singular: the tip cannot move along the arm." : cond === "near" ? "Close to a singularity: the ellipse is thin." : ""
  }`;

  const sliders: { label: string; idx: 0 | 1 }[] = [
    { label: "q1 (joint 1, from the x axis)", idx: 0 },
    { label: "q2 (joint 2, from link 1)", idx: 1 },
  ];

  const poses: { label: string; q: V2 }[] = positionOnly
    ? [{ label: "Back to the start", q: item.start }]
    : [
    { label: "This problem (30°, 60°)", q: [rad(30), rad(60)] },
    { label: "Best elbow (q2 = 90°)", q: [target[0], rad(90) * (target[1] < 0 ? -1 : 1)] },
    { label: "Nearly straight (q2 = 4°)", q: [target[0], rad(4) * (target[1] < 0 ? -1 : 1)] },
  ];

  return (
    <div className="iso" data-testid="explore2r" data-q1={deg(q[0]).toFixed(1)} data-q2={deg(q[1]).toFixed(1)} data-det={d.toFixed(4)} data-cond={cond} data-moving={moving ? "" : undefined}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="iso-svg cursor-grab touch-none select-none active:cursor-grabbing"
        role="img"
        aria-label={`${item.title}. ${summary}`}
        data-testid="explore2r-svg"
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          aim(e);
        }}
        onPointerMove={(e) => dragging.current && aim(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <Solid paths={scene.plate} tone="mid" />
        <path className="iso-line" data-tone="lo" d={still.plateTicks[0]} />
        <path className="iso-line" data-tone="mid" d={still.plateTicks[1]} />
        <path className="iso-line" data-tone="lo" data-dotted="" d={still.reach} />
        <path className="iso-line" data-tone="faint" d={still.axes} />
        <text className="iso-label" x={still.axisLabels.x[0]} y={still.axisLabels.x[1]} textAnchor="middle" dominantBaseline="middle">
          x
        </text>
        <text className="iso-label" x={still.axisLabels.y[0]} y={still.axisLabels.y[1]} textAnchor="middle" dominantBaseline="middle">
          y
        </text>
        <path className="iso-line" data-tone="lo" d={still.protractor[0]} />
        <path className="iso-line" data-tone="mid" d={still.protractor[1]} />
        <path className="iso-line iso-q" d={scene.q1Arc} />
        <text className="iso-label" x={scene.q1Label[0]} y={scene.q1Label[1]} textAnchor="middle" dominantBaseline="middle">
          q1
        </text>
        {goalRings.map((g) => (
          <g key={g.id} data-testid={`explore2r-goal-${g.id}`} data-reached={g.reached ? "" : undefined}>
            <path className="iso-line" data-tone={g.reached ? "hi" : "mid"} data-dashed={g.reached ? undefined : ""} d={g.ring} />
            <text className="iso-label" x={g.labelAt[0]} y={g.labelAt[1]} textAnchor="middle" dominantBaseline="middle">
              {g.reached ? `${g.label} ✓` : g.label}
            </text>
          </g>
        ))}
        {!positionOnly && (
          <>
            {/* On the floor, under the tip: the velocity ellipse and J's two columns. */}
            <path className="iso-line iso-ellipse" data-testid="explore2r-ellipse" d={scene.ellipse} />
            <path className="iso-line iso-col1" d={scene.col1} />
            <path className="iso-line iso-col2" d={scene.col2} />
          </>
        )}
        <path className="iso-line" data-tone="mid" data-dotted="" d={scene.plumb} />
        <circle className="iso-dot" cx={scene.tipDot[0]} cy={scene.tipDot[1]} r={2.2} />
        <Solid paths={scene.base} tone="hi" />
        <path className="iso-line" data-tone="faint" d={scene.baseKnurl} />
        {scene.pinFirst && <Solid paths={scene.pin} />}
        <Solid paths={scene.link1} />
        <Solid paths={scene.hub1} />
        <Solid paths={scene.spacer} />
        {!scene.pinFirst && <Solid paths={scene.pin} />}
        <Solid paths={scene.link2} />
        <Solid paths={scene.cap} />
        <path className="iso-line" data-tone="mid" data-dashed="" d={scene.ext} />
        <path className="iso-line iso-q" d={scene.q2Arc} />
        <text className="iso-label" x={scene.q2Label[0]} y={scene.q2Label[1]} textAnchor="middle" dominantBaseline="middle">
          q2
        </text>
      </svg>

      {positionOnly ? (
        <p className="mt-1 text-xs text-slate-400">Drag the hand, or use the sliders.</p>
      ) : (
        <>
      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300" aria-label="What the floor drawings mean">
        <li className="flex items-center gap-1.5">
          <svg className="h-2.5 w-4" viewBox="0 0 16 10" aria-hidden="true">
            <path className="iso-line iso-col1" d="M1 5H15" />
          </svg>
          Column 1 of J: the tip&apos;s velocity if only joint 1 turns
        </li>
        <li className="flex items-center gap-1.5">
          <svg className="h-2.5 w-4" viewBox="0 0 16 10" aria-hidden="true">
            <path className="iso-line iso-col2" d="M1 5H15" />
          </svg>
          Column 2: only joint 2 turns
        </li>
        <li className="flex items-center gap-1.5">
          <svg className="h-2.5 w-4" viewBox="0 0 16 10" aria-hidden="true">
            <ellipse className="iso-line iso-ellipse" cx="8" cy="5" rx="7" ry="3.5" />
          </svg>
          Every tip velocity the joints can make together
        </li>
      </ul>
      <p className="mt-1 text-xs text-slate-400">All drawn for joint speeds of {item.speed} rad/s. Drag the tool tip, or use the sliders.</p>
        </>
      )}

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          {sliders.map(({ label, idx }) => {
            const id = `${ids}-q${idx + 1}`;
            const value = Math.round(deg(target[idx]));
            return (
              <div key={idx}>
                <label htmlFor={id} className="flex justify-between text-xs text-slate-300">
                  <span>{label}</span>
                  <span className="num text-slate-100">{f0(value)}°</span>
                </label>
                <input
                  id={id}
                  type="range"
                  min={-180}
                  max={180}
                  step={1}
                  value={value}
                  aria-valuetext={positionOnly ? `${value} degrees` : `${value} degrees. det J ${f3(det2(jacobian(arm, target)))}`}
                  data-testid={`explore2r-q${idx + 1}`}
                  onChange={(e) => {
                    const v = rad(Number(e.currentTarget.value));
                    setTarget(idx === 0 ? [v, target[1]] : [target[0], v]);
                  }}
                  className="w-full accent-[var(--dj-signal)]"
                />
              </div>
            );
          })}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {poses.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setTarget(p.q)}
                className="rounded border border-slate-700 px-2 py-1 text-xs text-slate-200 hover:border-slate-500"
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              data-testid="explore2r-flip"
              onClick={() => setTarget(ik(arm, fk(arm, target).tip, target[1] < 0 ? 1 : -1))}
              className="rounded border border-slate-700 px-2 py-1 text-xs text-slate-200 hover:border-slate-500"
            >
              Flip the elbow
            </button>
          </div>
        </div>

        {positionOnly ? (
          <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1 text-sm" data-testid="explore2r-readout">
            <dt className="text-slate-400">Elbow</dt>
            <dd className="num text-slate-100" data-testid="explore2r-elbow">
              ({f3(elbow[0])}, {f3(elbow[1])}) m
            </dd>
            <dt className="text-slate-400">Hand</dt>
            <dd className="num text-slate-100" data-testid="explore2r-tip">
              ({f3(tip[0])}, {f3(tip[1])}) m
            </dd>
          </dl>
        ) : (
        <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1 text-sm" data-testid="explore2r-readout">
          <dt className="text-slate-400">Tip</dt>
          <dd className="num text-slate-100">
            ({f3(tip[0])}, {f3(tip[1])}) m
          </dd>
          <dt className="text-slate-400">J</dt>
          <dd className="num text-slate-100">
            <span className="inline-grid grid-cols-2 gap-x-3 border-x border-slate-600 px-1.5">
              <span className="text-cyan-300">{f3(j[0][0])}</span>
              <span className="text-amber-300">{f3(j[0][1])}</span>
              <span className="text-cyan-300">{f3(j[1][0])}</span>
              <span className="text-amber-300">{f3(j[1][1])}</span>
            </span>
          </dd>
          <dt className="text-slate-400">det J</dt>
          <dd className={`num ${cond === "singular" ? "text-red-300" : cond === "near" ? "text-amber-300" : "text-slate-100"}`} data-testid="explore2r-det">
            {f3(d)} m² <span className="text-slate-400">= l₁ l₂ sin q₂</span>
          </dd>
          <dt className="text-slate-400">Ellipse</dt>
          <dd className="num text-slate-100">
            half-axes {f3(s1 * item.speed)} and {f3(s2 * item.speed)} m/s
          </dd>
        </dl>
        )}
      </div>
      {!positionOnly && (
      <p className="mt-2 text-sm text-slate-200" data-testid="explore2r-note">
        {cond === "singular"
          ? "Singular: the two columns line up, the ellipse is a line, and no joint speeds can move the tip along the arm."
          : cond === "near"
            ? "Close to a singularity: the ellipse is thin. Moving the tip across its short axis needs very fast joints."
            : "Well away from a singularity: the tip can move in any direction. Turn q1 and watch det J: it doesn't change."}
      </p>
      )}
    </div>
  );
}
