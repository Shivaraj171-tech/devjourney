// The drawing kit for the live figures inside the Manipulators lessons (lesson.yaml `figure:`).
// A figure is a pure function from its slider values to pictures and one line of numbers, so
// node can unit-test the maths (lib/__tests__/figures.test.ts). components/figures/LessonFigure.tsx
// draws the result. Drawings are in panel pixels with y down; `scene` and `chart` convert.

export type Pt = [number, number];
export type P3 = [number, number, number];
/** Colours by role; the component maps them to the theme. a and b: the two things compared. */
export type Tone = "a" | "b" | "c" | "hi" | "mid" | "faint" | "good" | "bad";

export type Shape =
  | { k: "path"; pts: Pt[]; tone: Tone; w: number; dash?: boolean; closed?: boolean; fill?: boolean }
  | { k: "arrow"; from: Pt; to: Pt; tone: Tone; w: number }
  | { k: "dot"; at: Pt; r: number; tone: Tone; ring?: boolean }
  | { k: "text"; at: Pt; text: string; tone: Tone; anchor: "start" | "middle" | "end" };

export type Panel = { w: number; h: number; title?: string; shapes: Shape[] };
export type Knob = { id: string; label: string; min: number; max: number; step: number; start: number; unit?: string; digits?: number };
export type Frame = { panels: Panel[]; /** The numbers under the picture; also its text alternative. */ reading: string };
export type Figure = {
  id: string;
  title: string;
  /** One thing to do with it. */
  task: string;
  /** What the learner should have seen, shown under the picture. */
  notice: string;
  knobs: Knob[];
  /** A knob the Play button sweeps from its min to its max, in this many seconds. */
  play?: { knob: string; seconds: number };
  draw: (v: Record<string, number>) => Frame;
};

export const rad = (d: number) => (d * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;
/** A number for people: a real minus sign, and never "−0". */
export const num = (x: number, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace("-", "−");
export const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const along = (from: Pt, angle: number, len: number): Pt => [from[0] + len * Math.cos(angle), from[1] + len * Math.sin(angle)];

// ---------- a picture in world units ----------
type LineOpts = { w?: number; dash?: boolean; closed?: boolean; fill?: boolean };

/** A picture with equal axes: x0..x1 across the full width, y up. */
export function scene(x0: number, x1: number, y0: number, y1: number, title?: string, w = 300) {
  const s = w / (x1 - x0);
  const at = (p: Pt): Pt => [(p[0] - x0) * s, (y1 - p[1]) * s];
  const shapes: Shape[] = [];
  const self = {
    panel: { w, h: (y1 - y0) * s, title, shapes } as Panel,
    line(pts: Pt[], tone: Tone, o: LineOpts = {}) {
      shapes.push({ k: "path", pts: pts.map(at), tone, w: o.w ?? 2, dash: o.dash, closed: o.closed, fill: o.fill });
      return self;
    },
    arrow(from: Pt, to: Pt, tone: Tone, width = 2.5) {
      shapes.push({ k: "arrow", from: at(from), to: at(to), tone, w: width });
      return self;
    },
    dot(p: Pt, tone: Tone, r = 4, ring = false) {
      shapes.push({ k: "dot", at: at(p), r, tone, ring });
      return self;
    },
    text(p: Pt, text: string, tone: Tone = "mid", anchor: "start" | "middle" | "end" = "middle") {
      shapes.push({ k: "text", at: at(p), text, tone, anchor });
      return self;
    },
    circle(c: Pt, r: number, tone: Tone, o: LineOpts = {}) {
      return self.line(range(0, 2 * Math.PI, 64).map((t) => along(c, t, r)), tone, { w: 1.2, ...o });
    },
    /** Links from joint to joint, with a gripper ring at the end. */
    arm(pts: Pt[], tone: Tone = "hi", faint = false) {
      self.line(pts, tone, { w: faint ? 2 : 6 });
      if (!faint) pts.slice(0, -1).forEach((p) => self.dot(p, "mid", 4.5));
      return self.dot(pts[pts.length - 1], tone, faint ? 4 : 6, true);
    },
  };
  return self;
}

// ---------- a chart ----------
/** A line chart. Points outside the axes break the line instead of drawing over the frame. */
export function chart(o: { x: Pt; y: Pt; xl: string; yl: string; xt?: number[]; yt?: number[]; w?: number; h?: number; log?: boolean }) {
  const W = o.w ?? 300;
  const H = o.h ?? 210;
  const [l, r, t, b] = [38, 10, 22, 32];
  const at = (p: Pt): Pt => [l + ((p[0] - o.x[0]) / (o.x[1] - o.x[0])) * (W - l - r), t + ((o.y[1] - p[1]) / (o.y[1] - o.y[0])) * (H - t - b)];
  const inside = (p: Pt) => p[1] >= o.y[0] - 1e-9 && p[1] <= o.y[1] + 1e-9 && p[0] >= o.x[0] - 1e-9 && p[0] <= o.x[1] + 1e-9;
  const shapes: Shape[] = [];
  const raw = (pts: Pt[], tone: Tone, w: number, dash = false) => shapes.push({ k: "path", pts: pts.map(at), tone, w, dash });
  const tick = (v: number) => String(+v.toFixed(3)).replace("-", "−");
  for (const y of o.yt ?? o.y) {
    raw([[o.x[0], y], [o.x[1], y]], "faint", 1);
    shapes.push({ k: "text", at: [l - 5, at([0, y])[1]], text: o.log ? `1e${tick(y)}` : tick(y), tone: "mid", anchor: "end" });
  }
  for (const x of o.xt ?? o.x) shapes.push({ k: "text", at: [at([x, 0])[0], H - b + 11], text: tick(x), tone: "mid", anchor: "middle" });
  raw([[o.x[0], o.y[1]], [o.x[0], o.y[0]], [o.x[1], o.y[0]]], "mid", 1);
  shapes.push({ k: "text", at: [(l + W - r) / 2, H - 6], text: o.xl, tone: "mid", anchor: "middle" });
  shapes.push({ k: "text", at: [4, 9], text: o.yl, tone: "mid", anchor: "start" });
  const self = {
    panel: { w: W, h: H, shapes } as Panel,
    line(pts: Pt[], tone: Tone, opt: { w?: number; dash?: boolean } = {}) {
      let run: Pt[] = [];
      const flush = () => {
        if (run.length > 1) raw(run, tone, opt.w ?? 2.5, opt.dash);
        run = [];
      };
      for (const p of pts) if (inside(p)) run.push(p); else flush();
      flush();
      return self;
    },
    fn(f: (x: number) => number, tone: Tone, opt: { w?: number; dash?: boolean; from?: number; to?: number } = {}) {
      return self.line(range(opt.from ?? o.x[0], opt.to ?? o.x[1], 240).map((x): Pt => [x, f(x)]), tone, opt);
    },
    area(pts: Pt[], tone: Tone) {
      shapes.push({ k: "path", pts: pts.map(at), tone, w: 0, closed: true, fill: true });
      return self;
    },
    dot(p: Pt, tone: Tone, r = 4.5, ring = false) {
      if (inside(p)) shapes.push({ k: "dot", at: at(p), r, tone, ring });
      return self;
    },
    text(p: Pt, text: string, tone: Tone = "mid", anchor: "start" | "middle" | "end" = "middle") {
      shapes.push({ k: "text", at: at(p), text, tone, anchor });
      return self;
    },
    cursor(x: number) {
      raw([[x, o.y[0]], [x, o.y[1]]], "mid", 1, true);
      return self;
    },
  };
  return self;
}

// ---------- 3D, seen from a fixed corner ----------
export const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const add = (...vs: P3[]): P3 => vs.reduce((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]], [0, 0, 0]);
export const mul = (k: number, v: P3): P3 => [k * v[0], k * v[1], k * v[2]];
/** Rodrigues: v turned by q about the unit axis u. */
export const turn = (u: P3, q: number, v: P3): P3 => add(mul(Math.cos(q), v), mul(Math.sin(q), cross(u, v)), mul((1 - Math.cos(q)) * dot(u, v), u));
export const X: P3 = [1, 0, 0];
export const Y: P3 = [0, 1, 0];
export const Z: P3 = [0, 0, 1];

/** A fixed viewpoint without perspective: compass angle `az` from the x axis, `el` above the floor, in degrees. */
export const viewFrom = (az: number, el: number) => {
  const [sa, ca, se, ce] = [Math.sin(rad(az)), Math.cos(rad(az)), Math.sin(rad(el)), Math.cos(rad(el))];
  return (p: P3): Pt => [-sa * p[0] + ca * p[1], -se * (ca * p[0] + sa * p[1]) + ce * p[2]];
};
/** Where a 3D point lands on the page: x comes towards you to the left, y goes right, z up. */
export const flat = viewFrom(35, 24);

export type Pose = { o: P3; x: P3; y: P3; z: P3 };
export const HOME: Pose = { o: [0, 0, 0], x: X, y: Y, z: Z };
/** The pose turned about, and slid along, one of its OWN axes (post-multiplying). */
export const turnOwn = (p: Pose, axis: "x" | "y" | "z", q: number): Pose => ({ o: p.o, x: turn(p[axis], q, p.x), y: turn(p[axis], q, p.y), z: turn(p[axis], q, p.z) });
export const slideOwn = (p: Pose, axis: "x" | "y" | "z", d: number): Pose => ({ ...p, o: add(p.o, mul(d, p[axis])) });
/** Three labelled axis arrows: x blue, y orange, z violet. */
export function triad(s: ReturnType<typeof scene>, p: Pose, len: number, labels = "", w = 2.5) {
  (["x", "y", "z"] as const).forEach((k, i) => {
    const tip = add(p.o, mul(len, p[k]));
    s.arrow(flat(p.o), flat(tip), (["a", "b", "c"] as const)[i], w);
    s.text(flat(add(p.o, mul(len * 1.2, p[k]))), k + labels, (["a", "b", "c"] as const)[i]);
  });
}

// ---------- the course's two-link arm ----------
export const L1 = 0.5;
export const L2 = 0.4;
export const G = 9.81;
/** Base, elbow and gripper of the two-link arm. */
export function twoLink(q1: number, q2: number): [Pt, Pt, Pt] {
  const elbow = along([0, 0], q1, L1);
  return [[0, 0], elbow, along(elbow, q1 + q2, L2)];
}
/** Joint angles that put the gripper at p, or null out of reach. up: the elbow above the line. */
export function twoLinkIk(p: Pt, up = false): [number, number] | null {
  const c2 = (p[0] ** 2 + p[1] ** 2 - L1 ** 2 - L2 ** 2) / (2 * L1 * L2);
  if (Math.abs(c2) > 1 + 1e-9) return null;
  const q2 = Math.acos(clamp(c2, -1, 1)) * (up ? -1 : 1);
  return [Math.atan2(p[1], p[0]) - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2)), q2];
}
