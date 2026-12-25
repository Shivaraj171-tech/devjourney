// The maths behind the "play first" toys on the robot arms road (/robot-arms/): one small
// thing to move per Manipulators module, before any code. Pure functions, unit-tested
// (lib/__tests__/arms.test.ts), so the pictures, the numbers and the goals agree.
// Metres, radians, newtons and seconds; the components turn degrees into radians.

export type Pt = [number, number];
/** The road's flat arm: upper arm and forearm, in metres. */
export const ARM = { l1: 0.5, l2: 0.4 } as const;
export const G = 9.81;
export const rad = (deg: number) => (deg * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;

// ---------- module 1: a turned box ----------
/** The rotation matrix of a turn by q, as rows. */
export const rot2 = (q: number): [Pt, Pt] => [
  [Math.cos(q), -Math.sin(q)],
  [Math.sin(q), Math.cos(q)],
];
/** The label must face up: a quarter turn, within 3°. */
export const labelUp = (q: number) => Math.abs(deg(q) - 90) <= 3;

// ---------- module 2: from joint angles to the hand ----------
export function hand(q1: number, q2: number): { elbow: Pt; tip: Pt } {
  const elbow: Pt = [ARM.l1 * Math.cos(q1), ARM.l1 * Math.sin(q1)];
  return { elbow, tip: [elbow[0] + ARM.l2 * Math.cos(q1 + q2), elbow[1] + ARM.l2 * Math.sin(q1 + q2)] };
}
export const BOX: Pt = [0.2, 0.7];
export const distance = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** On the box: within 4 cm. */
export const onBox = (q1: number, q2: number) => distance(hand(q1, q2).tip, BOX) <= 0.04;

// ---------- module 3: how fast the hand can move ----------
/** The hand's velocity per joint speed, as rows (the 2R Jacobian). */
export function jac(q1: number, q2: number): [Pt, Pt] {
  const { elbow, tip } = hand(q1, q2);
  return [
    [-tip[1], -(tip[1] - elbow[1])],
    [tip[0], tip[0] - elbow[0]],
  ];
}
/** The largest and smallest hand speed when the two joint speeds together have length 1 rad/s. */
export function handSpeeds(q2: number): { most: number; least: number } {
  const [[a, b], [c, d]] = jac(0, q2);
  const s = a * a + b * b + c * c + d * d;
  const det = a * d - b * c;
  const root = Math.sqrt(Math.max(0, s * s - 4 * det * det));
  return { most: Math.sqrt((s + root) / 2), least: Math.sqrt(Math.max(0, (s - root) / 2)) };
}
/** Stuck: in its worst direction the hand gets under 1 cm/s. */
export const stuck = (q2: number) => handSpeeds(q2).least < 0.01;

// ---------- module 4: from a point back to joint angles ----------
/** Joint angles that put the hand on p, or null out of reach. `up` picks the other elbow. */
export function reach(p: Pt, up: boolean): Pt | null {
  const { l1, l2 } = ARM;
  const c2 = (p[0] ** 2 + p[1] ** 2 - l1 * l1 - l2 * l2) / (2 * l1 * l2);
  if (Math.abs(c2) > 1) return null;
  const q2 = (up ? -1 : 1) * Math.acos(c2);
  return [Math.atan2(p[1], p[0]) - Math.atan2(l2 * Math.sin(q2), l1 + l2 * Math.cos(q2)), q2];
}

// ---------- module 5: a move in time ----------
export const TURN = Math.PI / 2;
/** The motor's fastest turn, rad/s. */
export const SPEED_LIMIT = 1.5;
/** Fraction of the move done at fraction u of the time: rest to rest, smooth (the quintic). */
export const smooth = (u: number) => u ** 3 * (10 - 15 * u + 6 * u * u);
/** Joint speed at fraction u of a move of TURN in `seconds`. */
export const smoothSpeed = (u: number, seconds: number) => (TURN / seconds) * 30 * u * u * (1 - u) ** 2;
/** The top speed of the smooth move: 15/8 of the average, halfway. */
export const topSpeed = (seconds: number) => smoothSpeed(0.5, seconds);
/** Quick but allowed: under the limit, and no more than 0.15 s longer than it has to be. */
export const wellTimed = (seconds: number) => topSpeed(seconds) <= SPEED_LIMIT && seconds <= (1.875 * TURN) / SPEED_LIMIT + 0.15;

// ---------- module 6: what holding still costs ----------
export const MASS = { m1: 2, m2: 1.5 } as const;
/** Shoulder torque (N m) that holds the arm still; each link's weight acts at its middle. */
export function holdTorque(q1: number, q2: number): number {
  const { l1, l2 } = ARM;
  const x1 = (l1 / 2) * Math.cos(q1);
  const x2 = l1 * Math.cos(q1) + (l2 / 2) * Math.cos(q1 + q2);
  return G * (MASS.m1 * x1 + MASS.m2 * x2);
}
export const restful = (q1: number, q2: number) => Math.abs(holdTorque(q1, q2)) < 0.5;

// ---------- module 7: a spring and a damper ----------
/** A joint of inertia 1 pulled to 1 by a spring k and slowed by a damper d: its position over `seconds`. */
export function settle(k: number, d: number, seconds = 3, dt = 0.002): number[] {
  const xs = [0];
  let x = 0;
  let v = 0;
  for (let i = 0; i < Math.round(seconds / dt); i++) {
    v += (k * (1 - x) - d * v) * dt;
    x += v * dt;
    xs.push(x);
  }
  return xs;
}
/** How far past the goal it swings (share of the move), and when it last enters the 5% band (s, null if never). */
export function verdict(k: number, d: number): { overshoot: number; settled: number | null } {
  const dt = 0.002;
  const xs = settle(k, d, 3, dt);
  const last = xs.findLastIndex((x) => Math.abs(x - 1) > 0.05);
  return { overshoot: Math.max(0, Math.max(...xs) - 1), settled: last === xs.length - 1 ? null : (last + 1) * dt };
}
export function wellTuned(k: number, d: number): boolean {
  const v = verdict(k, d);
  return v.overshoot <= 0.05 && v.settled !== null && v.settled <= 0.8;
}

// ---------- module 8: two fingers and a box ----------
/** The toy's 1 kg box is crushed above this squeeze per finger (N). */
export const CRUSH = 14;
/** Squeeze per finger (N) that two fingers need to hold 1 kg still. */
export const gripNeeded = (mu: number) => G / (2 * mu);
export type Grip = "slips" | "held" | "crushed";
export const grip = (squeeze: number, mu: number): Grip => (squeeze > CRUSH ? "crushed" : squeeze >= gripNeeded(mu) ? "held" : "slips");

// ---------- module 9: past a post ----------
/** The toy's post: x, y and radius. The links are 8 cm thick. */
export const POST = { at: [0.3, 0.65] as Pt, r: 0.04 };
export const DODGE = { from: rad(18), to: rad(120) };
/** First the elbow folds, then the shoulder swings, then the elbow unfolds. t runs from 0 to 1. */
export function dodgePose(fold: number, t: number): Pt {
  const part = (from: number, to: number) => Math.max(0, Math.min(1, (t - from) / (to - from)));
  return [DODGE.from + part(0.25, 0.75) * (DODGE.to - DODGE.from), fold * (part(0, 0.25) - part(0.75, 1))];
}
function toLink(p: Pt, a: Pt, b: Pt): number {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
  return distance(p, [a[0] + t * dx, a[1] + t * dy]);
}
/** Air between the arm and the post (m); negative when they touch. */
export function air(q1: number, q2: number): number {
  const { elbow, tip } = hand(q1, q2);
  return Math.min(toLink(POST.at, [0, 0], elbow), toLink(POST.at, elbow, tip)) - POST.r - 0.04;
}
/** The least air on the whole move. */
export const leastAir = (fold: number) => Math.min(...Array.from({ length: 201 }, (_, i) => air(...dodgePose(fold, i / 200))));

// ---------- module 10: steer by the picture ----------
/** The box on the table (m, from the middle) and its side. The camera looks straight down. */
export const LOOK = { box: [0.22, -0.12] as Pt, side: 0.16, f: 600, w: 640, h: 480, want: 240 };
/** The box in the picture: its middle in pixels (v counts down) and its side. */
export function lookAt(x: number, y: number, z: number) {
  return { u: LOOK.w / 2 + (LOOK.f * (LOOK.box[0] - x)) / z, v: LOOK.h / 2 - (LOOK.f * (LOOK.box[1] - y)) / z, side: (LOOK.f * LOOK.side) / z };
}
/** The box fills the marked square. */
export const framed = (p: ReturnType<typeof lookAt>) => Math.hypot(p.u - LOOK.w / 2, p.v - LOOK.h / 2) <= 16 && Math.abs(p.side - LOOK.want) <= 16;

// ---------- module 11: the first run ----------
/** The hand's usual top speed while people stand close and drive the arm by hand (m/s). */
export const CLOSE_SPEED = 0.25;
/** The planned swing: a straight arm of 0.9 m turns by this much in 2 s, smoothly. */
export const SWING = { angle: rad(100), seconds: 2, reach: ARM.l1 + ARM.l2 };
/** The hand's top speed (m/s) with the speed slider at `percent`. A smooth move peaks at 1.5 times its average. */
export const handPeak = (percent: number) => (1.5 * SWING.angle * SWING.reach * percent) / 100 / SWING.seconds;
/** Slow enough for a first run, and not slower than it has to be. */
export const goodOverride = (percent: number) => handPeak(percent) <= CLOSE_SPEED && handPeak(percent) > CLOSE_SPEED * 0.8;

// ---------- module 12: ask the teacher ----------
/** A copy goes from `from` to `to` in `steps` steps, and each step leans `lean` metres to the same side. */
export const COPY = { from: [0.25, 0.65] as Pt, to: [0.75, 0.15] as Pt, steps: 50, lean: 0.003, allowed: 0.025 };
/** Where the hand is after k steps, when the teacher puts it back on the line after every `every` steps. */
export function copyAt(k: number, every: number): Pt {
  const { from, to, steps, lean } = COPY;
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const off = (lean * offSteps(k, every)) / Math.hypot(dx, dy);
  return [from[0] + (dx * k) / steps - dy * off, from[1] + (dy * k) / steps + dx * off];
}
/** Steps since the hand was last put back. It is still off at the step where the teacher is asked. */
const offSteps = (k: number, every: number) => (k === 0 ? 0 : ((k - 1) % every) + 1);
/** The largest distance from the line on the whole way (m). */
export const copyOff = (every: number) => COPY.lean * Math.min(every, COPY.steps);
/** How often the teacher is asked before the box is reached. */
export const questions = (every: number) => Math.ceil(COPY.steps / every) - 1;
/** Close enough all the way, without asking more often than needed. */
export const goodAsking = (every: number) => copyOff(every) <= COPY.allowed && copyOff(every + 1) > COPY.allowed;

// ---------- module 13: sort a cloud into things ----------
/** The boxes on the table, from the side: where each starts and ends, and how high it is (m). */
export const THINGS = [{ from: 0.1, to: 0.24, high: 0.04 }, { from: 0.3, to: 0.44, high: 0.1 }, { from: 0.7, to: 0.9, high: 0.18 }];
/** What the camera sees from the side, a point every 2 cm. The table trembles by up to 1.2 cm. */
export const SEEN: Pt[] = Array.from({ length: 51 }, (_, i) => {
  const x = i * 0.02;
  const box = THINGS.find((b) => x > b.from - 0.001 && x < b.to + 0.001);
  return [x, box ? box.high : 0.012 * Math.abs(Math.sin(5 * i))];
});
/** The points above the cut, in heaps joined by steps of at most `gap`. */
export function sorted(cut: number, gap: number): Pt[][] {
  let left = SEEN.filter((p) => p[1] > cut + 1e-9);
  const out: Pt[][] = [];
  while (left.length) {
    const heap = [left[0]];
    left = left.slice(1);
    for (const p of heap) {
      heap.push(...left.filter((q) => distance(p, q) <= gap + 1e-9));
      left = left.filter((q) => distance(p, q) > gap + 1e-9);
    }
    out.push(heap);
  }
  return out;
}
/** One heap for each box, and nothing of the table. */
export const goodSorting = (cut: number, gap: number) => {
  const heaps = sorted(cut, gap);
  return heaps.length === THINGS.length && heaps.every((h, i) => h.length === SEEN.filter((p) => p[1] === THINGS[i].high).length && h.every((p) => p[1] === THINGS[i].high));
};

// ---------- module 14: stop before somebody arrives ----------
/** The scanner sees the person at `seen` metres. Speeds in m/s, brakes in m/s². */
export const VISIT = { seen: 1.5, walk: 1.6, react: 0.1, brakes: 3, keep: 0.2 };
/** Seconds until the arm stands still. */
export const restAfter = (speed: number) => VISIT.react + speed / VISIT.brakes;
/** Arm and person after t seconds: how far each has come towards the other (m). */
export function meeting(speed: number, t: number): { arm: number; person: number; gap: number } {
  const braking = Math.max(0, Math.min(t, restAfter(speed)) - VISIT.react);
  const arm = speed * Math.min(t, VISIT.react) + speed * braking - (VISIT.brakes * braking ** 2) / 2;
  const person = VISIT.walk * t;
  return { arm, person, gap: VISIT.seen - arm - person };
}
const roomLeft = (speed: number) => meeting(speed, restAfter(speed)).gap;
/** The arm rests in time, and the next faster setting (0.1 m/s more) would not. */
export const goodVisit = (speed: number) => roomLeft(speed) >= VISIT.keep && roomLeft(speed + 0.1) < VISIT.keep;

// ---------- module 15: a joint to spare ----------
/** The hand holds a cup in place. The last link points in some direction, and the rest of the arm follows. */
export const SPARE = { cup: [0.65, 0.55] as Pt, last: 0.3, posts: [[0.65, 0.3], [0.15, 0.5]] as Pt[], clear: 0.06 };
const toSegment = (p: Pt, a: Pt, b: Pt) => {
  const d: Pt = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)));
  return distance(p, [a[0] + t * d[0], a[1] + t * d[1]]);
};
/** Base, both elbows and the hand when the last link points `turn` degrees, or null if the arm can't stand like that. */
export function spareArm(turn: number): Pt[] | null {
  const { cup, last } = SPARE;
  const second: Pt = [cup[0] - last * Math.cos(rad(turn)), cup[1] - last * Math.sin(rad(turn))];
  const q = reach(second, true);
  return q && [[0, 0], hand(q[0], q[1]).elbow, second, cup];
}
/** The smallest distance between the arm and the middle of a post (m). */
export const sparest = (arm: Pt[]) => Math.min(...SPARE.posts.flatMap((p) => arm.slice(1).map((b, i) => toSegment(p, arm[i], b))));
export const goodElbow = (turn: number) => {
  const arm = spareArm(turn);
  return arm !== null && sparest(arm) >= SPARE.clear;
};
