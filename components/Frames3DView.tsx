"use client";
// The Lab viewer's 3D view: coordinate frames drawn by `viz.frames3d` / `viz.arm3d`
// (lib/runner/lab.py, parsed by lib/lab/viz.ts). A dependency-free canvas renderer:
// perspective projection from an orbit camera (lib/lab/view3d.ts), a grid on the
// floor (z = 0), each frame as a triad (x red, y green, z blue, and every tip
// labelled x / y / z so the colours are never the only cue), links between origins,
// a dashed target pose, points and a trail. Drag (mouse or touch) or the arrow keys
// turn the view, + / − zoom, 0 resets; the replay bar is the one the 2D arm uses.
// A text summary under the canvas says where every frame is and where its axes point.
// A six-joint arm (the UR lessons) is drawn as a solid cobot (lib/lab/armSolid.ts) by default,
// with the frames drawn over it; "Stick figure" switches back to the thin lines.
// Drawing runs on requestAnimationFrame: at most one paint per display frame, playback blends
// small steps between recorded frames (view3d.ts itemAt), and dragging doesn't re-render React
// on every pointer event.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import type { Frames3DItem, Vec3 } from "@/lib/lab/viz";
import { armSolids, circlePoints, convexHull, isSixAxisScene, type CapStyle, type Cylinder } from "@/lib/lab/armSolid";
import {
  arrowsAt,
  cameraBasis,
  itemAt,
  smoothSteps,
  defaultCamera,
  ellipsoidsAt,
  floorGrid,
  frames3dSummary,
  frameShapes,
  orbit,
  PITCH_STEP,
  project,
  sceneBounds,
  shapeDepth,
  triadLength,
  viewSummary,
  YAW_STEP,
  zoom,
  type Camera,
  type Shape,
  placeLabels,
} from "@/lib/lab/view3d";
import { ReplayBar, useReplay } from "./LabReplay";
import Icon from "@/components/icons/Icon";

/** The app's palette (Tailwind 400s on the page colour), as canvas colours. */
const C = {
  bg: "#04090c", // --dj-page
  grid: "#1b2328", // slate-800
  gridMain: "#30393f", // slate-700
  x: "#f87171", // red-400
  y: "#4ade80", // green-400
  z: "#60a5fa", // blue-400
  link: "#cbd5e1", // slate-300
  arm: "#e2e8f0", // slate-200
  trail: "#a78bfa", // violet-400
  line: "#fbbf24", // amber-400
  target: "#fbbf24",
  point: "#f472b6", // pink-400
  ellipsoid: "#22d3ee", // cyan-400
  arrow: "#e879f9", // fuchsia-400
  text: "#e2e8f0",
  leader: "#94a3b8", // slate-400
  shadow: "rgba(0, 0, 0, 0.38)",
  outline: "rgba(4, 9, 12, 0.6)",
};

/** The solid arm's paint: light satin metal with a blue-grey joint cap, a dark tool flange. Our own palette. */
const METAL = { highlight: "#f8fafc", light: "#e2e8f0", mid: "#b8c2cc", dark: "#5b6672" };
const BASE_METAL = { highlight: "#e2e8f0", light: "#cbd5e1", mid: "#94a3b8", dark: "#475569" };
const CAP: Record<CapStyle, string> = { body: "#d4dbe3", cap: "#7fa8cf", flange: "#3f4753" };

/** Paint the solid arm: a soft floor shadow, then each cylinder back to front, shaded from the upper left. */
function drawSolids(ctx: CanvasRenderingContext2D, solids: Cylinder[], cam: Camera, w: number, h: number) {
  const { eye } = cameraBasis(cam);
  type Painted = { c: Cylinder; hull: { x: number; y: number }[]; ends: [{ x: number; y: number }[], { x: number; y: number }[]]; pa: { x: number; y: number }; pb: { x: number; y: number }; depth: number };
  const painted: Painted[] = [];
  const shadow = new Path2D();
  for (const c of solids) {
    const axis: Vec3 = [c.b[0] - c.a[0], c.b[1] - c.a[1], c.b[2] - c.a[2]];
    const L = Math.hypot(axis[0], axis[1], axis[2]);
    if (!(L > 1e-9)) continue;
    const u: Vec3 = [axis[0] / L, axis[1] / L, axis[2] / L];
    const ringA = circlePoints(c.a, u, c.r);
    const ringB = circlePoints(c.b, u, c.r);
    const pa = project(c.a, cam, w, h);
    const pb = project(c.b, cam, w, h);
    const ends = [ringA, ringB].map((ring) => ring.map((p) => project(p, cam, w, h)));
    if (!pa || !pb || ends.some((e) => e.some((p) => !p))) continue;
    const flat = ends as { x: number; y: number; depth: number }[][];
    // The floor shadow: the same cylinder squashed onto z = 0 (light from straight above).
    const floor = [...ringA, ...ringB].map((p) => project([p[0], p[1], 0], cam, w, h));
    if (floor.every((p) => p)) {
      const hull = convexHull(floor as { x: number; y: number }[]);
      hull.forEach((p, i) => (i === 0 ? shadow.moveTo(p.x, p.y) : shadow.lineTo(p.x, p.y)));
      shadow.closePath();
    }
    painted.push({ c, hull: convexHull([...flat[0], ...flat[1]]), ends: [flat[0], flat[1]], pa, pb, depth: (pa.depth + pb.depth) / 2 });
  }
  ctx.fillStyle = C.shadow;
  ctx.fill(shadow, "nonzero");
  painted.sort((p, q) => q.depth - p.depth);
  for (const { c, hull, ends, pa, pb } of painted) {
    if (hull.length < 3) continue;
    // Shade across the cylinder: lit on the side facing the upper left of the screen.
    let dx = pb.x - pa.x;
    let dy = pb.y - pa.y;
    const dl = Math.hypot(dx, dy);
    if (dl < 1e-6) {
      dx = 1;
      dy = 0;
    } else {
      dx /= dl;
      dy /= dl;
    }
    let nx = -dy;
    let ny = dx;
    if (nx + ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    const cx = (pa.x + pb.x) / 2;
    const cy = (pa.y + pb.y) / 2;
    let lo = Infinity;
    let hi = -Infinity;
    for (const p of hull) {
      const t = (p.x - cx) * nx + (p.y - cy) * ny;
      lo = Math.min(lo, t);
      hi = Math.max(hi, t);
    }
    const m = c.part === "base" ? BASE_METAL : METAL;
    const g = ctx.createLinearGradient(cx + nx * hi, cy + ny * hi, cx + nx * lo, cy + ny * lo);
    g.addColorStop(0, m.light);
    g.addColorStop(0.22, m.highlight);
    g.addColorStop(0.55, m.mid);
    g.addColorStop(1, m.dark);
    ctx.beginPath();
    hull.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = C.outline;
    ctx.lineWidth = 1;
    ctx.stroke();
    // The end face that looks at the camera (at most one of the two can).
    const axis: Vec3 = [c.b[0] - c.a[0], c.b[1] - c.a[1], c.b[2] - c.a[2]];
    const facing = (end: Vec3, sign: number) => sign * ((eye[0] - end[0]) * axis[0] + (eye[1] - end[1]) * axis[1] + (eye[2] - end[2]) * axis[2]) > 0;
    const faces: [number, CapStyle][] = [];
    if (facing(c.b, 1)) faces.push([1, c.capB]);
    else if (facing(c.a, -1)) faces.push([0, c.capA]);
    for (const [k, style] of faces) {
      const ring = ends[k];
      ctx.beginPath();
      ring.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.fillStyle = CAP[style];
      ctx.fill();
      ctx.stroke();
      if (style === "flange") {
        // The tool flange's bolt circle, as a lighter inner ring.
        const ex = ring.reduce((s, p) => s + p.x, 0) / ring.length;
        const ey = ring.reduce((s, p) => s + p.y, 0) / ring.length;
        ctx.beginPath();
        ring.forEach((p, i) => {
          const x = ex + (p.x - ex) * 0.6;
          const y = ey + (p.y - ey) * 0.6;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.strokeStyle = "#9ca3af";
        ctx.stroke();
      }
    }
  }
}

const roleColor = (role: string): string =>
  role.startsWith("ellipsoid") ? C.ellipsoid : role === "arrow" ? C.arrow : role.endsWith("x") ? C.x : role.endsWith("y") ? C.y : role.endsWith("z") ? C.z : role === "arm" ? C.arm : role === "trail" ? C.trail : role === "line" ? C.line : C.link;

function draw(ctx: CanvasRenderingContext2D, item: Frames3DItem, frame: number, cam: Camera, w: number, h: number, radius: number, center: Vec3, solid: boolean) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // The floor grid (z = 0); the lines through the origin a little brighter.
  const grid = floorGrid(center, radius);
  for (const [a, b] of grid.lines) {
    const pa = project(a, cam, w, h);
    const pb = project(b, cam, w, h);
    if (!pa || !pb) continue;
    const main = (Math.abs(a[0]) < 1e-9 && Math.abs(b[0]) < 1e-9) || (Math.abs(a[1]) < 1e-9 && Math.abs(b[1]) < 1e-9);
    ctx.strokeStyle = main ? C.gridMain : C.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pb.x, pb.y);
    ctx.stroke();
  }
  // The solid arm first (when on and the frame is drawable as one); the frames, trail, target
  // and labels then go on top, so the robot never hides what the lesson is about.
  const solids = solid ? armSolids(item.frames[frame] ?? []) : null;
  if (solids) drawSolids(ctx, solids, cam, w, h);
  // Everything else, back to front; labels last so they are always readable.
  const shapes = frameShapes(item, frame, triadLength(item, radius)).filter(
    (s) => !solids || !((s.kind === "segment" && s.role === "arm") || (s.kind === "dot" && s.role === "joint")),
  );
  const sorted = shapes
    .filter((s) => s.kind !== "label")
    .map((s) => ({ s, d: shapeDepth(s, cam, w, h) }))
    .filter((x): x is { s: Exclude<Shape, { kind: "label" }>; d: number } => x.d !== null)
    .sort((a, b) => b.d - a.d);
  for (const { s } of sorted) {
    if (s.kind === "arrow") {
      const a = project(s.a, cam, w, h)!;
      const b = project(s.b, cam, w, h)!;
      ctx.strokeStyle = C.arrow;
      ctx.fillStyle = C.arrow;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      // The head, in screen space so it always faces the viewer.
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      if (len > 1) {
        const ux = (b.x - a.x) / len;
        const uy = (b.y - a.y) / len;
        const head = Math.min(11, len * 0.45);
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - ux * head - uy * head * 0.5, b.y - uy * head + ux * head * 0.5);
        ctx.lineTo(b.x - ux * head + uy * head * 0.5, b.y - uy * head - ux * head * 0.5);
        ctx.closePath();
        ctx.fill();
      }
    } else if (s.kind === "segment") {
      const a = project(s.a, cam, w, h)!;
      const b = project(s.b, cam, w, h)!;
      const target = s.role.startsWith("target");
      ctx.strokeStyle = roleColor(s.role);
      const ell = s.role === "ellipsoid" || s.role === "ellipsoid-axis";
      ctx.globalAlpha = target ? 0.75 : s.role === "trail" ? 0.7 : s.role === "ellipsoid" ? 0.8 : 1;
      ctx.lineWidth = s.role === "arm" ? 7 : s.role === "link" ? 2 : s.role === "trail" || s.role === "line" || ell ? 1.5 : 2.5;
      ctx.setLineDash(target || s.role === "line" || s.role === "ellipsoid-axis" ? [5, 4] : []);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    } else if (s.kind === "dot") {
      const p = project(s.at, cam, w, h)!;
      ctx.beginPath();
      if (s.role === "target") {
        ctx.strokeStyle = C.target;
        ctx.lineWidth = 2;
        ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
        ctx.stroke();
      } else if (s.role === "joint") {
        ctx.fillStyle = C.bg;
        ctx.strokeStyle = C.arm;
        ctx.lineWidth = 2;
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = s.role === "point" ? C.point : C.arm;
        ctx.arc(p.x, p.y, s.role === "point" ? 4.5 : 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.textBaseline = "middle";
  // Measure every label first, then place them so none overlap or leave the canvas (placeLabels).
  const fontFor = (axis: boolean) => (axis ? "bold 12px ui-sans-serif, system-ui, sans-serif" : "11px ui-sans-serif, system-ui, sans-serif");
  const labels = shapes.flatMap((s) => {
    if (s.kind !== "label") return [];
    const p = project(s.at, cam, w, h);
    if (!p) return [];
    const axis = s.role === "x" || s.role === "y" || s.role === "z";
    ctx.font = fontFor(axis);
    // Axis letters at the tips; a frame's name just under its origin; the target's name under that;
    // a point's name to its right. So labels that share a spot (a box sitting on its target) don't collide.
    const side = s.role === "point" || s.role === "arrow" || s.role === "ellipsoid";
    const x = side ? p.x + 8 : p.x;
    const y = axis || side ? p.y : s.role === "name" ? p.y + 13 : p.y + 26;
    // Names, targets, points and arrows matter more than axis letters, which repeat on every frame.
    const priority = axis ? 1 : 3;
    const tw = ctx.measureText(s.text).width + 4;
    return [{ s, axis, side, box: { x, y, w: tw, h: axis ? 14 : 13, align: side ? ("left" as const) : ("center" as const), priority, ...(axis ? {} : { ax: p.x, ay: p.y }) } }];
  });
  const spots = placeLabels(labels.map((l) => l.box), w, h);
  // Leader lines first, under every label: from the named point to the nearest edge of its moved label.
  ctx.strokeStyle = C.leader;
  ctx.lineWidth = 1;
  labels.forEach(({ box }, i) => {
    const lead = spots[i].leader;
    if (!spots[i].shown || !lead) return;
    const left = box.align === "center" ? spots[i].x - box.w / 2 : spots[i].x;
    const ex = Math.min(Math.max(lead.x, left), left + box.w);
    const ey = Math.min(Math.max(lead.y, spots[i].y - box.h / 2), spots[i].y + box.h / 2);
    ctx.beginPath();
    ctx.moveTo(lead.x, lead.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  });
  labels.forEach(({ s, axis, side }, i) => {
    const spot = spots[i];
    if (!spot.shown || s.kind !== "label") return;
    ctx.font = fontFor(axis);
    ctx.textAlign = side ? "left" : "center";
    // A dark halo keeps the text readable over lines.
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.bg;
    ctx.strokeText(s.text, spot.x, spot.y);
    ctx.fillStyle = axis || s.role === "arrow" || s.role === "ellipsoid" ? roleColor(s.role) : s.role === "point" ? C.point : s.role === "target" ? C.target : C.text;
    ctx.fillText(s.text, spot.x, spot.y);
  });
}

export default function Frames3DView({ item }: { item: Frames3DItem }) {
  const { center, radius } = useMemo(() => sceneBounds(item), [item]);
  // Steps small enough to blend during playback (an origin moves at most 15% of the scene).
  const smooth = useMemo(() => smoothSteps(item, radius * 0.15), [item, radius]);
  const sixAxis = useMemo(() => item.style === "arm" && item.frames.some(isSixAxisScene), [item]);
  const [look, setLook] = useState<"robot" | "stick">("robot");
  const solid = sixAxis && look === "robot";
  const [cam, setCam] = useState<Camera>(() => defaultCamera(item));
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ x: number; y: number; id: number } | null>(null);
  const [width, setWidth] = useState(300);
  // Near-square on a phone; wider panes (the desktop results pane) get a landscape view that
  // uses the full width without towering over the checks. The projection keeps its aspect.
  const height = Math.round(Math.min(340, Math.max(220, width * (width < 520 ? 0.78 : 0.5))));

  // What the next paint shows. Kept in a ref so playback and dragging can paint without a render.
  const sceneRef = useRef({ item, cam, width, height, pos: 0, solid, radius, center });
  const rafRef = useRef(0);
  const paint = useCallback(() => {
    rafRef.current = 0;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const v = sceneRef.current;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const bw = Math.round(v.width * dpr);
    const bh = Math.round(v.height * dpr);
    // Resizing the backing store clears it and costs a reallocation: only when the size changes.
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const at = itemAt(v.item, v.pos, smooth);
    draw(ctx, at.item, at.frame, v.cam, v.width, v.height, v.radius, v.center, v.solid);
  }, [smooth]);
  /** Paint on the next display frame (many requests in one frame: one paint). */
  const schedule = useCallback(() => {
    if (!rafRef.current) rafRef.current = requestAnimationFrame(paint);
  }, [paint]);
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  // Playback: paint every display frame at the fractional position, straight from the rAF tick.
  const onPosition = useCallback(
    (pos: number) => {
      sceneRef.current.pos = pos;
      paint();
    },
    [paint],
  );
  const { frame, last, playing, toggle, scrub } = useReplay(item.frames.length, onPosition);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    // Measured before the first paint, so the canvas never flashes at a placeholder width.
    const measure = () => setWidth(Math.max(200, Math.floor(el.clientWidth)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Anything React knows about changed: paint it (synchronously, so a new run shows at once).
  useLayoutEffect(() => {
    const prev = sceneRef.current;
    // While playing, the rAF tick owns the position (it is ahead of the integer `frame`).
    const pos = playing && Math.floor(prev.pos) === frame ? prev.pos : frame;
    // Mid-drag, the ref's camera is newer than React's.
    sceneRef.current = { item, cam: dragRef.current ? prev.cam : cam, width, height, pos, solid, radius, center };
    paint();
  }, [item, frame, cam, width, height, solid, radius, center, playing, paint]);

  const summary = frames3dSummary(item, frame);
  const view = viewSummary(cam);
  const turn = (dYaw: number, dPitch: number) => setCam((c) => orbit(c, dYaw, dPitch));
  const zoomBy = (factor: number) => setCam((c) => zoom(c, factor, radius));

  const onKeyDown = (e: ReactKeyboardEvent<HTMLCanvasElement>) => {
    const keys: Record<string, () => void> = {
      ArrowLeft: () => turn(-YAW_STEP, 0),
      ArrowRight: () => turn(YAW_STEP, 0),
      ArrowUp: () => turn(0, PITCH_STEP),
      ArrowDown: () => turn(0, -PITCH_STEP),
      "+": () => zoomBy(1.25),
      "=": () => zoomBy(1.25),
      "-": () => zoomBy(0.8),
      "0": () => setCam(defaultCamera(item)),
    };
    const action = keys[e.key];
    if (action) {
      e.preventDefault();
      action();
    }
  };
  // Dragging: turn the camera in the ref and paint on the next display frame; React hears
  // about the new camera (attributes, the view text) once the drag ends.
  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    dragRef.current = { ...d, x: e.clientX, y: e.clientY };
    sceneRef.current = { ...sceneRef.current, cam: orbit(sceneRef.current.cam, -dx * 0.01, dy * 0.01) };
    schedule();
  };
  const endDrag = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setCam(sceneRef.current.cam);
  };

  const deg = (r: number) => String(Math.round((r * 180) / Math.PI));
  const hasTarget = item.target !== null;
  const btn = "rounded-md bg-slate-800 px-2.5 py-1 text-sm text-white hover:bg-slate-700";
  return (
    <div data-testid="lab-3d">
      <div ref={wrapRef} className="w-full">
        <canvas
          ref={canvasRef}
          data-testid="lab-3d-canvas"
          data-frame={frame}
          data-yaw={deg(cam.yaw)}
          data-pitch={deg(cam.pitch)}
          data-dist={cam.dist.toFixed(2)}
          data-triads={item.axes.slice(0, item.frames[0]?.length ?? 0).filter(Boolean).length}
          data-ellipsoids={ellipsoidsAt(item, frame).length}
          data-arrows={arrowsAt(item, frame).length}
          data-look={solid ? "robot" : "stick"}
          tabIndex={0}
          role="img"
          aria-label={`${item.title}.${solid ? " Drawn as a solid six-joint robot arm, its frames on top." : ""} ${summary}. ${view}. Drag or use the arrow keys to turn the view, plus and minus to zoom, 0 to reset.`}
          aria-roledescription="3D view"
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          style={{ width, height }}
          className="block cursor-grab touch-none rounded-md active:cursor-grabbing"
        />
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-1.5">
        <button type="button" data-testid="lab-3d-zoom-in" aria-label="Zoom in" onClick={() => zoomBy(1.25)} className={btn}>
          ＋
        </button>
        <button type="button" data-testid="lab-3d-zoom-out" aria-label="Zoom out" onClick={() => zoomBy(0.8)} className={btn}>
          －
        </button>
        <button type="button" data-testid="lab-3d-turn-left" aria-label="Turn the view left" onClick={() => turn(-YAW_STEP, 0)} className={btn}>
          ⟲
        </button>
        <button type="button" data-testid="lab-3d-turn-right" aria-label="Turn the view right" onClick={() => turn(YAW_STEP, 0)} className={btn}>
          ⟳
        </button>
        <button type="button" data-testid="lab-3d-reset" onClick={() => setCam(defaultCamera(item))} className={`${btn} text-xs`}>
          Reset view
        </button>
        {sixAxis && (
          <button
            type="button"
            data-testid="lab-3d-look"
            aria-pressed={look === "stick"}
            onClick={() => setLook((l) => (l === "robot" ? "stick" : "robot"))}
            className={`${btn} text-xs`}
          >
            {look === "robot" ? "Stick figure" : "Solid robot"}
          </button>
        )}
        <span className="text-[11px] text-slate-400" data-testid="lab-3d-view">
          {view}: drag or use ←↑→↓
        </span>
      </div>
      <ReplayBar frame={frame} last={last} playing={playing} onToggle={toggle} onScrub={scrub} valueText={summary} />
      <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-300" aria-label="Legend">
        <li>
          <span className="font-bold text-red-400">x</span> red
        </li>
        <li>
          <span className="font-bold text-green-400">y</span> green
        </li>
        <li>
          <span className="font-bold text-blue-400">z</span> blue
        </li>
        {solid && (
          <li className="flex items-center gap-1">
            <span aria-hidden className="inline-block h-2.5 w-3.5 rounded-sm border border-slate-500" style={{ background: "linear-gradient(var(--dj-solid-hi), var(--dj-solid-lo))" }} /> robot body (built on your frames)
          </li>
        )}
        {hasTarget && (
          <li className="flex items-center gap-1">
            <span aria-hidden className="inline-block w-3 border-t-2 border-dashed border-amber-400" /> target
          </li>
        )}
        {item.trail !== null && (
          <li className="flex items-center gap-1">
            <span aria-hidden className="inline-block h-0.5 w-3 bg-violet-400" /> path so far
          </li>
        )}
        {item.ellipsoids.some((e) => e.length > 0) && (
          <li className="flex items-center gap-1">
            <span aria-hidden className="inline-block h-2.5 w-3.5 rounded-full border border-cyan-400" /> ellipsoid
          </li>
        )}
        {item.arrows.some((a) => a.length > 0) && (
          <li className="flex items-center gap-1">
            <span aria-hidden className="font-bold text-fuchsia-400">→</span> arrow
          </li>
        )}
        {item.points.length > 0 && (
          <li className="flex items-center gap-1">
            <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full bg-pink-400" /> points
          </li>
        )}
      </ul>
      {item.badBottom && (
        <p className="mt-1 text-[11px] font-semibold text-rose-300" data-testid="lab-3d-warning">
          <Icon name="warning" className="mr-1" />A transform&apos;s bottom row is not [0, 0, 0, 1]: that is not a proper homogeneous transform (drawn from its top three rows).
        </p>
      )}
      <p className="mt-1 text-xs text-slate-300" data-testid="lab-3d-summary" aria-live={playing ? "off" : "polite"}>
        {summary}
      </p>
      {item.caption && <p className="mt-1 text-xs text-slate-400">{item.caption}</p>}
    </div>
  );
}
