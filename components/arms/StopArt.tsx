// One small drawing per stop on the robot arms road, so a stop can be found by its picture
// as well as its name: on the road, on the home page's module rows, in the notes and projects.
// One hand for all of them: a 160 x 100 sheet, ink for the arm, a pale line for what is only
// thought (a ghost pose, a path), and lime for the one thing the stop is about.
// Decorative: the stop's title says the same in words, so every drawing is aria-hidden.
import type { ReactNode } from "react";

const INK = "var(--dj-ink)";
const PALE = "var(--color-slate-600)";
const MARK = "var(--iso-ellipse)";
const FLOOR = 88;

type Pt = readonly [number, number];

/** The points of an arm: a base and each link as [length, angle], angles in degrees from the
 *  x axis and measured up, each one relative to the link before it. */
function chain(base: Pt, links: readonly Pt[]): Pt[] {
  let [x, y] = base;
  let a = 0;
  return [base, ...links.map(([len, turn]) => {
    a += turn;
    x += len * Math.cos((a * Math.PI) / 180);
    y -= len * Math.sin((a * Math.PI) / 180);
    return [x, y] as const;
  })];
}
/** Two links from `base` to `tip`, elbow on the given side (law of cosines). */
function elbowTo(base: Pt, tip: Pt, l1: number, l2: number, side: 1 | -1): Pt[] {
  const [dx, dy] = [tip[0] - base[0], tip[1] - base[1]];
  const r = Math.hypot(dx, dy);
  const along = (l1 * l1 - l2 * l2 + r * r) / (2 * r);
  const off = side * Math.sqrt(Math.max(0, l1 * l1 - along * along));
  return [base, [base[0] + (dx * along - dy * off) / r, base[1] + (dy * along + dx * off) / r], tip];
}
const n = (v: number) => Number(v.toFixed(1));
const d = (pts: readonly Pt[]) => `M${pts.map((p) => `${n(p[0])} ${n(p[1])}`).join("L")}`;

const Line = ({ path, c = INK, w = 2, dash }: { path: string; c?: string; w?: number; dash?: string }) => (
  <path d={path} fill="none" stroke={c} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" />
);
const Dot = ({ at, r = 3.5, c = MARK }: { at: Pt; r?: number; c?: string }) => <circle cx={n(at[0])} cy={n(at[1])} r={r} fill={c} />;
const Floor = () => <Line path={`M8 ${FLOOR}H152`} c={PALE} w={1.5} />;

/** An arm: links, open joints, and a foot on the floor. `ghost` is a pose it only could be in. */
function Arm({ pts, ghost = false, foot = true }: { pts: Pt[]; ghost?: boolean; foot?: boolean }) {
  const c = ghost ? PALE : INK;
  const [bx, by] = pts[0];
  return (
    <>
      {foot && !ghost && <Line path={`M${bx - 9} ${FLOOR}L${bx - 5} ${by}H${bx + 5}L${bx + 9} ${FLOOR}`} />}
      <Line path={d(pts)} c={c} w={ghost ? 2 : 4.5} />
      {pts.slice(0, -1).map((p, i) => (
        <circle key={i} cx={n(p[0])} cy={n(p[1])} r={ghost ? 2.5 : 4} fill="var(--dj-page)" stroke={c} strokeWidth="2" />
      ))}
    </>
  );
}
/** An arrow with a filled head. */
function Arrow({ from, to, c = MARK, w = 2.5 }: { from: Pt; to: Pt; c?: string; w?: number }) {
  const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const at = (back: number, side: number): Pt => [to[0] - back * Math.cos(a) - side * Math.sin(a), to[1] - back * Math.sin(a) + side * Math.cos(a)];
  return (
    <>
      <Line path={d([from, at(6, 0)])} c={c} w={w} />
      <path d={`${d([to, at(8, 4), at(8, -4)])}Z`} fill={c} />
    </>
  );
}
const Box = ({ x, y, s = 18, c = INK, turn = 0 }: { x: number; y: number; s?: number; c?: string; turn?: number }) => (
  <rect x={x} y={y} width={s} height={s} rx="1.5" fill="none" stroke={c} strokeWidth="2" transform={turn ? `rotate(${turn} ${x + s / 2} ${y + s / 2})` : undefined} />
);

const twoLink = chain([42, 78], [[42, 68], [44, -62]]);
const sixJoint = chain([36, 78], [[20, 90], [42, -28], [38, -70], [16, -62]]);
const flat = chain([34, 64], [[46, 14], [44, -14]]);
const goal: Pt = [112, 46];
const above = elbowTo([44, 78], goal, 44, 44, -1);
const below = elbowTo([44, 78], goal, 44, 44, 1);
const held: Pt = [116, 40];
/** A smooth start and stop (3s² - 2s³), as a path across the sheet. */
const ease = Array.from({ length: 25 }, (_, i): Pt => {
  const s = i / 24;
  return [24 + 112 * s, 78 - 58 * (3 * s * s - 2 * s ** 3)];
});
/** A swing that dies away onto its line. */
const settle = Array.from({ length: 61 }, (_, i): Pt => {
  const t = i / 60;
  return [22 + 122 * t, 40 + 46 * Math.exp(-4.2 * t) * Math.cos(17 * t)];
});
const shown = (k: number) => Array.from({ length: 21 }, (_, i): Pt => {
  const s = i / 20;
  return [24 + 108 * s, 76 - 44 * s - (26 + k) * Math.sin(Math.PI * s)];
});

const ART: Record<string, ReactNode> = {
  // Move an arm by hand: the arm, and the arc its hand sweeps.
  level1: <><Floor /><Line path={`M${n(twoLink[2][0])} ${n(twoLink[2][1])}A${44} ${44} 0 0 1 ${n(twoLink[1][0] + 30)} ${n(twoLink[1][1] + 32.2)}`} c={MARK} dash="1 6" w={3} /><Arm pts={twoLink} /><Dot at={twoLink[2]} r={5} /></>,
  // Python: a loop over a list, the marked line running.
  python: <><Line path="M44 18H34V82H44M116 18H126V82H116" /><Line path="M50 32H92M60 45H108M60 58H96M50 71H74" c={PALE} w={4} /><Line path="M60 45H108" c={MARK} w={4} /></>,
  // Maths: the triangle inside an angle.
  maths: <><Line path="M30 78H118V24" c={PALE} /><Line path="M30 78L118 24" w={3} /><Line path="M108 78V68H118" c={PALE} w={1.5} /><Line path="M62 78A32 32 0 0 0 57.3 61.3" c={MARK} w={3} /></>,
  // Which way a thing is facing: a turned box and its two arrows.
  m1: <><Line path="M80 90V12M34 60H140" c={PALE} w={1.5} dash="2 5" /><Box x={60} y={40} s={40} turn={-24} /><Arrow from={[80, 60]} to={[127, 39]} /><Arrow from={[80, 60]} to={[63, 22]} c={INK} /></>,
  // Joint angles to the hand: a longer arm, the hand marked.
  m2: <><Floor /><Arm pts={sixJoint} /><Line path={`M${n(sixJoint[4][0])} ${n(sixJoint[4][1])}V${FLOOR}`} c={MARK} w={1.5} dash="2 4" /><Dot at={sixJoint[4]} r={5} /></>,
  // How fast can the hand move: the speed ellipse and one arrow.
  m3: <><Floor /><Arm pts={twoLink} /><ellipse cx={n(twoLink[2][0])} cy={n(twoLink[2][1])} rx="25" ry="9" transform={`rotate(-62 ${n(twoLink[2][0])} ${n(twoLink[2][1])})`} fill="none" stroke={PALE} strokeWidth="2" /><Arrow from={twoLink[2]} to={[twoLink[2][0] + 14, twoLink[2][1] - 27]} /></>,
  // Reach for a point: two ways to get there.
  m4: <><Floor /><Arm pts={below} ghost /><Arm pts={above} /><circle cx={goal[0]} cy={goal[1]} r="9" fill="none" stroke={MARK} strokeWidth="2" /><Dot at={goal} /></>,
  // Smoothly and on time: even ticks of the clock, close together at both ends.
  m5: <><Line path="M24 14V84H144" c={PALE} w={1.5} /><Line path={d(ease)} />{[0, 4, 8, 12, 16, 20, 24].map((i) => <Dot key={i} at={ease[i]} />)}</>,
  // What the motors carry: a load pulling down, the shoulder pushing back.
  m6: <><Floor /><Line path="M34 88V64" w={4.5} /><Arm pts={flat} foot={false} /><Arrow from={flat[2]} to={[flat[2][0], 82]} /><Line path="M18 72A18 18 0 0 1 28 47" c={MARK} w={2.5} /><path d="M35 45L26 42L28 52Z" fill={MARK} /></>,
  // Hold steady: a swing that settles on its line.
  m7: <><Line path="M22 40H146" c={MARK} w={2} dash="2 5" /><Line path="M22 12V88" c={PALE} w={1.5} /><Line path={d(settle)} w={2.5} /></>,
  // Grasping: two fingers, one box, where they push.
  m8: <><Line path="M80 8V20M52 20H108M52 20V58H60M108 20V58H100" w={4} /><rect x="64" y="40" width="32" height="34" rx="2" fill="none" stroke={MARK} strokeWidth="2.5" /><Line path="M64 58L78 51M64 58L78 65M96 58L82 51M96 58L82 65" c={PALE} w={1.5} /><Line path="M40 88H120" c={PALE} w={1.5} /></>,
  // Around obstacles: a way between two posts.
  m9: <><circle cx="62" cy="34" r="16" fill="none" stroke={INK} strokeWidth="2.5" /><circle cx="102" cy="68" r="16" fill="none" stroke={INK} strokeWidth="2.5" /><Line path="M20 80C54 84 64 62 82 51S112 18 142 20" c={MARK} w={2.5} /><Dot at={[20, 80]} r={4} /><Dot at={[142, 20]} r={4} /></>,
  // Cameras: the box, and its small picture on the way to the lens.
  m10: <><Line path="M14 40H34V62H14ZM34 46L42 41V61L34 56" w={2.5} /><Line path="M42 51L126 20M42 51L126 82" c={PALE} w={1.5} /><Line path="M72 34V68" c={PALE} /><Line path="M72 45.4V56.6" c={MARK} w={4} /><Box x={114} y={36} s={30} /></>,
  // A real robot: the arm and the pendant with its stop button.
  m11: <><Floor /><Arm pts={chain([38, 78], [[34, 80], [34, -74], [12, -76]])} /><Line path="M48 84C70 96 78 70 98 72" c={PALE} w={2} /><rect x="98" y="34" width="42" height="46" rx="4" fill="none" stroke={INK} strokeWidth="2.5" /><Line path="M106 62H126M106 70H120" c={PALE} w={3} /><circle cx="119" cy="47" r="6.5" fill={MARK} /></>,
  // Learning from people: three tries shown, one copy learned.
  m12: <><Line path={d(shown(-14))} c={PALE} /><Line path={d(shown(9))} c={PALE} /><Line path={d(shown(-3))} c={PALE} /><Line path={d(shown(-6))} c={MARK} w={3} /><Dot at={[24, 76]} r={4} c={INK} /><Dot at={[132, 32]} r={4} c={INK} /></>,
  // Depth: nearer things are bigger points.
  m13: <>{Array.from({ length: 5 }, (_, r) => Array.from({ length: 9 }, (_, c) => { const near = r >= 1 && r <= 3 && c >= 3 && c <= 5; return <Dot key={`${r}-${c}`} at={[24 + 14 * c, 20 + 15 * r]} r={near ? 4.8 : 1.4 + 0.3 * r} c={near ? MARK : "var(--color-slate-500)"} />; }))}</>,
  // Next to people: a person, the arm, and the gap between them.
  m14: <><Floor /><Arm pts={chain([34, 78], [[34, 76], [30, -66]])} /><circle cx="124" cy="32" r="8" fill="none" stroke={INK} strokeWidth="2.5" /><Line path="M108 88V62C108 50 114 46 124 46S140 50 140 62V88" w={2.5} /><Line path="M75 40V54M104 40V54" c={MARK} w={2} /><Line path="M75 47H104" c={MARK} w={2.5} /></>,
  // A joint to spare: the hand stays, the elbow is free.
  m15: <><Floor /><Arm pts={elbowTo([44, 78], held, 58, 38, 1)} ghost /><Arm pts={elbowTo([44, 78], held, 42, 46, -1)} ghost /><Arm pts={elbowTo([44, 78], held, 58, 38, -1)} /><Dot at={held} r={5} /></>,
  // Level 1's third lesson: the hand kept on a straight line.
  line: <><Floor /><Line path="M96 20V78" c={MARK} w={2.5} dash="2 6" /><Arm pts={elbowTo([36, 78], [96, 72], 40, 40, -1)} ghost /><Arm pts={elbowTo([36, 78], [96, 30], 40, 40, -1)} /><Dot at={[96, 30]} r={5} /></>,
  // On paper: a sheet, some working, a mark.
  exam: <><Line path="M50 10H98L112 24V90H50ZM98 10V24H112" w={2.5} /><Line path="M60 36H94M60 47H102M60 58H86" c={PALE} w={3} /><Line path="M80 74L87 81L102 65" c={MARK} w={3.5} /></>,
  // The Robotics Lab: Grabby over a box.
  lab: <><Floor /><Line path="M80 10V34M62 34H98M62 34V52M98 34V52" w={4} /><rect x="68" y="64" width="24" height="23" rx="1.5" fill="none" stroke={MARK} strokeWidth="2.5" /><Line path="M80 44V58" c={PALE} dash="1 5" w={2.5} /></>,
};

/** The drawing for a stop's id (lib/arms/road.ts), or "lab" or "line". Nothing if there is none. */
export default function StopArt({ id, className = "" }: { id: string; className?: string }) {
  const art = ART[id];
  if (!art) return null;
  return (
    <svg viewBox="0 0 160 100" className={`iso block ${className}`} aria-hidden focusable="false" data-art={id}>
      {art}
    </svg>
  );
}
