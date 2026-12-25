"use client";
// "Play first": one small thing to move per Manipulators module, on the robot arms road.
// No code and no formulas to know: move the sliders, try the one goal, read what it meant.
// Every number comes from lib/arms/toys.ts. The pictures use the Anatomy kit's colours
// (the .iso variables in app/globals.css), so they follow the light and dark themes.
import { useId, useState, type ReactNode } from "react";
import type { ToyId } from "@/lib/arms/road";
import {
  air,
  ARM,
  COPY,
  copyAt,
  copyOff,
  dodgePose,
  BOX,
  CRUSH,
  deg,
  distance,
  grip,
  gripNeeded,
  hand,
  handSpeeds,
  holdTorque,
  jac,
  framed,
  goodAsking,
  goodElbow,
  goodSorting,
  goodVisit,
  meeting,
  restAfter,
  VISIT,
  goodOverride,
  handPeak,
  labelUp,
  leastAir,
  LOOK,
  lookAt,
  onBox,
  POST,
  questions,
  SEEN,
  sorted,
  SPARE,
  spareArm,
  sparest,
  rad,
  reach,
  restful,
  rot2,
  settle,
  smooth,
  smoothSpeed,
  SPEED_LIMIT,
  stuck,
  SWING,
  topSpeed,
  TURN,
  verdict,
  wellTimed,
  wellTuned,
  type Pt,
} from "@/lib/arms/toys";

const C1 = "var(--iso-col1)";
const C2 = "var(--iso-col2)";
const CQ = "var(--iso-q)";
const HI = "var(--iso-hi)";
const MID = "var(--iso-mid)";
const FAINT = "var(--iso-faint)";
const SIGNAL = "var(--iso-ellipse)";
const FAIL = "var(--dj-fail)";

const num = (v: number, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace("-", "−");
/** World metres to the drawing (y up). */
const P = (p: Pt) => `${p[0].toFixed(4)},${(-p[1]).toFixed(4)}`;
const line = (pts: Pt[]) => `M${pts.map(P).join("L")}`;

function Slider({ label, value, min, max, step = 1, show, onChange, testId }: { label: string; value: number; min: number; max: number; step?: number; show: string; onChange: (v: number) => void; testId: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="flex justify-between gap-3 text-sm text-slate-300">
        <span>{label}</span>
        <span className="num text-slate-100">{show}</span>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} data-testid={testId} onChange={(e) => onChange(Number(e.currentTarget.value))} className="h-8 w-full accent-[var(--dj-signal)]" />
    </div>
  );
}

/** One toy: the picture, the sliders, the live reading, the goal and what it meant. */
function Toy({ id, goal, done, meaning, reading, picture, children }: { id: ToyId; goal: string; done: boolean; meaning: string; reading: ReactNode; picture: ReactNode; children: ReactNode }) {
  // Once reached, the meaning stays on screen while the learner keeps playing.
  const [reached, setReached] = useState(false);
  if (done && !reached) setReached(true);
  return (
    <div className="iso rounded-lg border border-rule p-3 sm:p-4" data-testid={`toy-${id}`} data-done={reached ? "" : undefined}>
      <p className="text-slate-100">
        <strong className="font-semibold">Try this.</strong> {goal}
      </p>
      <div className="mt-3 grid items-center gap-4 sm:grid-cols-[minmax(0,320px)_1fr]">
        <div className="mx-auto w-full max-w-[320px]">{picture}</div>
        <div className="space-y-3">
          {children}
          <p className="num text-sm text-slate-100" data-testid={`toy-${id}-reading`}>
            {reading}
          </p>
        </div>
      </div>
      <p role="status" className={reached ? "mt-3 border-l-2 border-signal pl-3 text-slate-200" : "sr-only"} data-testid={`toy-${id}-meaning`}>
        {reached && (
          <>
            <strong className="font-semibold text-pass">{done ? "Done." : "You solved this one."}</strong> {meaning}
          </>
        )}
      </p>
    </div>
  );
}

function Scene({ box, label, children }: { box: [number, number, number, number]; label: string; children: ReactNode }) {
  return (
    <svg viewBox={box.join(" ")} className="block w-full" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

function Label({ at, children, colour = MID, size = 0.06, anchor = "middle" }: { at: Pt; children: ReactNode; colour?: string; size?: number; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={at[0]} y={-at[1]} textAnchor={anchor} dominantBaseline="middle" fontSize={size} style={{ fill: colour }}>
      {children}
    </text>
  );
}

function ArmLines({ q1, q2, faint = false }: { q1: number; q2: number; faint?: boolean }) {
  const { elbow, tip } = hand(q1, q2);
  return (
    <g opacity={faint ? 0.3 : 1}>
      <path d={line([[0, 0], elbow])} style={{ stroke: C1 }} strokeWidth={0.05} strokeLinecap="round" />
      <path d={line([elbow, tip])} style={{ stroke: C2 }} strokeWidth={0.04} strokeLinecap="round" />
      <circle cx={0} cy={0} r={0.04} style={{ fill: HI }} />
      <circle cx={elbow[0]} cy={-elbow[1]} r={0.028} style={{ fill: HI }} />
      <circle cx={tip[0]} cy={-tip[1]} r={0.035} fill="none" style={{ stroke: HI }} strokeWidth={0.014} />
    </g>
  );
}

function Arrow({ from, to, colour, width = 0.02 }: { from: Pt; to: Pt; colour: string; width?: number }) {
  const d: Pt = [to[0] - from[0], to[1] - from[1]];
  const len = Math.hypot(...d);
  if (len < 0.01) return null;
  const a = Math.atan2(d[1], d[0]);
  const h = Math.min(0.08, len * 0.4);
  const wing = (s: number): Pt => [to[0] - h * Math.cos(a + s * 0.5), to[1] - h * Math.sin(a + s * 0.5)];
  return <path d={line([from, to]) + line([wing(1), to, wing(-1)])} fill="none" style={{ stroke: colour }} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />;
}

function CrateAt({ at, size = 0.1, colour = MID }: { at: Pt; size?: number; colour?: string }) {
  return <rect x={at[0] - size / 2} y={-at[1] - size / 2} width={size} height={size} fill="none" style={{ stroke: colour }} strokeWidth={0.014} />;
}

function TurnToy() {
  const [a, setA] = useState(0);
  const q = rad(a);
  const [[c, ms], [s, c2]] = rot2(q);
  const at = (x: number, y: number): Pt => [c * x + ms * y, s * x + c2 * y];
  return (
    <Toy
      id="turn"
      goal="The label (blue arrow) has to point straight up. Turn the box."
      done={labelUp(q)}
      meaning="Look at the little table. Its blue column says where the blue arrow points (across, then up), and its orange column does the same for the orange one. Two arrows describe the whole turn, and that table is called a rotation matrix."
      reading={
        <span className="inline-grid grid-cols-[auto_auto_auto] gap-x-4 gap-y-1 text-right">
          <span className="text-left text-slate-300">across</span>
          <span style={{ color: C1 }}>{num(c)}</span>
          <span style={{ color: C2 }}>{num(ms)}</span>
          <span className="text-left text-slate-300">up</span>
          <span style={{ color: C1 }}>{num(s)}</span>
          <span style={{ color: C2 }}>{num(c2)}</span>
        </span>
      }
      picture={
        <Scene box={[-1.2, -1.2, 2.4, 2.4]} label={`A box turned by ${a} degrees`}>
          <path d="M-1.2 0H1.2M0 -1.2V1.2" style={{ stroke: FAINT }} strokeWidth={0.01} />
          <path d={`${line([at(-0.55, -0.4), at(0.55, -0.4), at(0.55, 0.4), at(-0.55, 0.4)])}Z`} style={{ stroke: HI, fill: "var(--iso-top)" }} strokeWidth={0.03} strokeLinejoin="round" />
          <Arrow from={[0, 0]} to={at(1, 0)} colour={C1} width={0.045} />
          <Arrow from={[0, 0]} to={at(0, 1)} colour={C2} width={0.045} />
        </Scene>
      }
    >
      <Slider label="Turn the box" value={a} min={-180} max={180} show={`${num(a, 0)}°`} onChange={setA} testId="toy-turn-a" />
    </Toy>
  );
}

function HandToy() {
  const [a, setA] = useState(20);
  const [b, setB] = useState(30);
  const { tip } = hand(rad(a), rad(b));
  return (
    <Toy
      id="hand"
      goal="Put the hand (the ring) on the box, using only the two joints."
      done={onBox(rad(a), rad(b))}
      meaning="You found the angles by trying. Module 2 gives you the rule that goes from the angles to the hand in one step, for two joints and then for six."
      reading={
        <>
          the hand is {num(distance(tip, BOX) * 100, 0)} cm from the box
        </>
      }
      picture={
        <Scene box={[-0.95, -1, 1.95, 1.45]} label="A two-joint arm seen from the side and a box to reach">
          <path d="M-0.95 0H1" style={{ stroke: FAINT }} strokeWidth={0.01} />
          <CrateAt at={BOX} colour={SIGNAL} />
          <ArmLines q1={rad(a)} q2={rad(b)} />
        </Scene>
      }
    >
      <Slider label="Shoulder" value={a} min={0} max={150} show={`${a}°`} onChange={setA} testId="toy-hand-q1" />
      <Slider label="Elbow" value={b} min={-150} max={150} show={`${num(b, 0)}°`} onChange={setB} testId="toy-hand-q2" />
    </Toy>
  );
}

function SpeedToy() {
  const [b, setB] = useState(90);
  const q1 = rad(25);
  const { tip } = hand(q1, rad(b));
  const j = jac(q1, rad(b));
  const { most, least } = handSpeeds(rad(b));
  const ring = Array.from({ length: 73 }, (_, i): Pt => {
    const u = rad(i * 5);
    const k = 0.45;
    return [tip[0] + k * (j[0][0] * Math.cos(u) + j[0][1] * Math.sin(u)), tip[1] + k * (j[1][0] * Math.cos(u) + j[1][1] * Math.sin(u))];
  });
  return (
    <Toy
      id="speed"
      goal="The loop shows how fast the hand can go in each direction. Move the elbow until the loop is squashed flat."
      done={stuck(rad(b))}
      meaning="With the arm straight, no joint can move the hand further out. That pose is called a singularity. Real arms slow down or stop near one, and module 3 shows how to see it coming."
      reading={
        <>
          fastest {num(most)} m/s, slowest {num(least)} m/s
        </>
      }
      picture={
        <Scene box={[-0.35, -1.05, 1.7, 1.35]} label="A two-joint arm with a loop at the hand showing its speed in every direction">
          <path d={`${line(ring)}Z`} style={{ stroke: SIGNAL, fill: SIGNAL }} fillOpacity={0.12} strokeWidth={0.016} />
          <ArmLines q1={q1} q2={rad(b)} />
        </Scene>
      }
    >
      <Slider label="Elbow" value={b} min={0} max={150} show={`${b}°`} onChange={setB} testId="toy-speed-q2" />
    </Toy>
  );
}

function ReachToy() {
  const [x, setX] = useState(0.5);
  const [y, setY] = useState(0.4);
  const [up, setUp] = useState(false);
  const q = reach([x, y], up);
  const away = Math.atan2(y, x);
  return (
    <Toy
      id="reach"
      goal="Now you move the box and the arm finds its own angles. Flip the elbow to see a second way to reach the same box. Then push the box to where the arm can't reach it."
      done={!q}
      meaning="Most boxes can be reached in two ways, some in one and some in none. Finding those angles is module 4. A good program also says so when there is no answer."
      reading={
        q ? (
          <>
            shoulder {num(deg(q[0]), 0)}°, elbow {num(deg(q[1]), 0)}°
          </>
        ) : (
          <>
            out of reach: even the straight arm is {num((Math.hypot(x, y) - ARM.l1 - ARM.l2) * 100, 1)} cm too short
          </>
        )
      }
      picture={
        <Scene box={[-0.5, -1.05, 1.6, 1.35]} label={q ? "The arm's hand is on the box" : "The box is out of the arm's reach"}>
          <circle cx={0} cy={0} r={ARM.l1 + ARM.l2} fill="none" style={{ stroke: FAINT }} strokeWidth={0.01} strokeDasharray="0.04 0.03" />
          <CrateAt at={[x, y]} colour={q ? SIGNAL : FAIL} />
          {q ? <ArmLines q1={q[0]} q2={q[1]} /> : <ArmLines q1={away} q2={0} faint />}
        </Scene>
      }
    >
      <Slider label="Box, across" value={x} min={0.1} max={1} step={0.01} show={`${num(x)} m`} onChange={setX} testId="toy-reach-x" />
      <Slider label="Box, up" value={y} min={0} max={0.95} step={0.01} show={`${num(y)} m`} onChange={setY} testId="toy-reach-y" />
      <button type="button" data-testid="toy-reach-flip" onClick={() => setUp(!up)} className="min-h-9 rounded border border-slate-600 px-3 py-1 text-sm text-slate-100 hover:border-slate-400">
        Flip the elbow
      </button>
    </Toy>
  );
}

function TimeToy() {
  const [t, setT] = useState(1.2);
  const top = topSpeed(t);
  const over = top > SPEED_LIMIT;
  const X = (s: number) => s / 4;
  const Y = (v: number) => v / 6;
  const curve = Array.from({ length: 81 }, (_, i): Pt => [X((i / 80) * t), Y(smoothSpeed(i / 80, t))]);
  // The arm at equal time steps: close together at the ends, far apart in the middle.
  const ghosts = Array.from({ length: 9 }, (_, i) => TURN * smooth(i / 8));
  return (
    <Toy
      id="time"
      goal="The arm turns a quarter circle. Make it as quick as you can while the speed curve stays under the motor's limit."
      done={wellTimed(t)}
      meaning="A smooth move starts and stops gently, so it has to go faster than average in the middle, nearly twice as fast. Module 5 works out the shortest time each motor allows."
      reading={
        <>
          top speed {num(deg(top), 0)}° a second, limit {num(deg(SPEED_LIMIT), 0)}°.{" "}
          <span style={over ? { color: FAIL } : undefined}>{over ? "Too fast for the motor." : wellTimed(t) ? "Quick, and allowed." : "Allowed, but it could be quicker."}</span>
        </>
      }
      picture={
        <Scene box={[-0.08, -0.98, 1.18, 1.72]} label={`Speed over a move of ${num(t)} seconds, against the motor's limit`}>
          <path d={line([[0, 0.95], [0, 0], [1.05, 0]])} fill="none" style={{ stroke: MID }} strokeWidth={0.008} />
          <path d={line([[0, Y(SPEED_LIMIT)], [1.05, Y(SPEED_LIMIT)]])} style={{ stroke: FAIL }} strokeWidth={0.01} strokeDasharray="0.03 0.02" />
          <Label at={[1.05, Y(SPEED_LIMIT) + 0.05]} anchor="end">
            motor limit
          </Label>
          <path d={line(curve)} fill="none" style={{ stroke: over ? FAIL : SIGNAL }} strokeWidth={0.02} strokeLinejoin="round" />
          <Label at={[1.05, -0.06]} anchor="end">
            time, 0 to 4.2 s
          </Label>
          <Label at={[0.03, 0.92]} anchor="start">
            speed
          </Label>
          <g transform="translate(0.12 0.66)">
            {ghosts.map((g, i) => (
              <path key={i} d={line([[0, 0], [0.45 * Math.cos(g), 0.45 * Math.sin(g)]])} style={{ stroke: i === 8 ? C1 : MID }} strokeWidth={i === 0 || i === 8 ? 0.03 : 0.01} strokeLinecap="round" />
            ))}
          </g>
        </Scene>
      }
    >
      <Slider label="Time for the move" value={t} min={0.8} max={4} step={0.05} show={`${num(t)} s`} onChange={setT} testId="toy-time-t" />
    </Toy>
  );
}

function WeightToy() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const tau = holdTorque(rad(a), rad(b));
  const share = Math.min(1, Math.abs(tau) / holdTorque(0, 0));
  return (
    <Toy
      id="weight"
      goal="The bar shows how hard the shoulder motor works just to hold the arm still. Find a pose where the bar is empty."
      done={restful(rad(a), rad(b))}
      meaning="Weight only pulls on a joint when it hangs out to the side. Above the shoulder, or balanced around it, it costs the motor nothing. Module 6 adds what it costs to speed up."
      reading={
        <>
          shoulder motor {num(Math.abs(tau), 1)} N m <span className="text-slate-300">(newton metres, a twist: 1 N m is about 100 g hanging 1 m out)</span>
        </>
      }
      picture={
        <Scene box={[-1, -1.05, 2, 1.45]} label={`The arm seen from the side. The shoulder motor holds ${num(Math.abs(tau), 1)} newton metres`}>
          <ArmLines q1={rad(a)} q2={rad(b)} />
          <rect x={-0.9} y={0.2} width={1.8} height={0.09} fill="none" style={{ stroke: MID }} strokeWidth={0.01} />
          <rect x={-0.9} y={0.2} width={1.8 * share} height={0.09} style={{ fill: SIGNAL }} />
        </Scene>
      }
    >
      <Slider label="Shoulder" value={a} min={0} max={180} show={`${a}°`} onChange={setA} testId="toy-weight-q1" />
      <Slider label="Elbow" value={b} min={-150} max={150} show={`${num(b, 0)}°`} onChange={setB} testId="toy-weight-q2" />
    </Toy>
  );
}

function SpringToy() {
  const [k, setK] = useState(40);
  const [d, setD] = useState(1);
  const xs = settle(k, d);
  const v = verdict(k, d);
  const pts = xs.filter((_, i) => i % 10 === 0).map((x, i): Pt => [(i * 0.02) / 3, x / 2.2]);
  const y1 = 1 / 2.2;
  return (
    <Toy
      id="spring"
      goal="The arm is pulled to the dashed line by a spring. Make it arrive within 0.8 seconds, with almost no swinging past."
      done={wellTuned(k, d)}
      meaning="The spring decides how hard the arm is pulled to its goal, and the damper how much it is slowed on the way. Those two numbers are a PD controller, and module 7 starts with it."
      reading={
        <>
          swings {num(v.overshoot * 100, 0)}% past, {v.settled === null ? "still moving after 3 s" : `settled after ${num(v.settled)} s`}
        </>
      }
      picture={
        <Scene box={[-0.06, -0.98, 1.12, 1.12]} label="The arm's position over three seconds, and the goal it should settle on">
          <path d={line([[0, 0.95], [0, 0], [1, 0]])} fill="none" style={{ stroke: MID }} strokeWidth={0.008} />
          <rect x={0} y={-y1 * 1.05} width={1} height={y1 * 0.1} style={{ fill: SIGNAL }} opacity={0.15} />
          <path d={line([[0, y1], [1, y1]])} style={{ stroke: MID }} strokeWidth={0.008} strokeDasharray="0.03 0.02" />
          <path d={line([[0.8 / 3, 0], [0.8 / 3, 0.95]])} style={{ stroke: FAINT }} strokeWidth={0.008} />
          <Label at={[0.8 / 3 + 0.02, 0.92]} anchor="start" size={0.05}>
            0.8 s
          </Label>
          <path d={line(pts)} fill="none" style={{ stroke: CQ }} strokeWidth={0.016} strokeLinejoin="round" />
          <Label at={[1, y1 + 0.05]} anchor="end" size={0.05}>
            goal
          </Label>
          <Label at={[1, -0.06]} anchor="end" size={0.05}>
            time, 0 to 3 s
          </Label>
        </Scene>
      }
    >
      <Slider label="Spring (how hard it pulls)" value={k} min={5} max={100} show={`${k}`} onChange={setK} testId="toy-spring-k" />
      <Slider label="Damper (how much it slows the arm)" value={d} min={0} max={25} step={0.5} show={num(d, 1)} onChange={setD} testId="toy-spring-d" />
    </Toy>
  );
}

function GripToy() {
  const [f, setF] = useState(4);
  const [mu, setMu] = useState(0.5);
  const state = grip(f, mu);
  const w = state === "crushed" ? 0.36 : 0.5;
  const boxY = state === "slips" ? -0.62 : 0;
  return (
    <Toy
      id="grip"
      goal="Two fingers hold a 1 kg box. Squeeze enough to keep it, without crushing it. Then make the box slippery and try again."
      done={state === "held"}
      meaning="The fingers don't carry the box from below. Friction does the work, and it only grows when you squeeze. With a friction of 0.35 or less, no squeeze works for this box. Module 8 finds the right squeeze, and the right places for the fingers."
      reading={
        <>
          {state === "slips" ? "It slips." : state === "held" ? "Held." : `Crushed. This box gives way above ${CRUSH} N.`} It takes {num(gripNeeded(mu), 1)} N per finger <span className="text-slate-300">(1 N is about the weight of 100 g)</span>
        </>
      }
      picture={
        <Scene box={[-0.9, -0.75, 1.8, 1.75]} label={state === "slips" ? "The box has slipped out of the fingers" : state === "held" ? "The box is held between two fingers" : "The box is crushed between two fingers"}>
          <path d="M-0.9 0.88H0.9" style={{ stroke: MID }} strokeWidth={0.02} />
          <rect x={-w / 2} y={-0.25 - boxY} width={w} height={0.5} style={{ stroke: state === "crushed" ? FAIL : HI, fill: "var(--iso-top)" }} strokeWidth={0.025} />
          {[-1, 1].map((s) => (
            <g key={s}>
              <rect x={s * (w / 2 + 0.06) - 0.05} y={-0.6} width={0.1} height={0.72} style={{ fill: C1 }} />
              <Arrow from={[s * (w / 2 + 0.14 + 0.022 * f), 0]} to={[s * (w / 2 + 0.13), 0]} colour={SIGNAL} width={0.03} />
            </g>
          ))}
        </Scene>
      }
    >
      <Slider label="Squeeze, per finger" value={f} min={0} max={20} step={0.5} show={`${num(f, 1)} N`} onChange={setF} testId="toy-grip-f" />
      <Slider label="Grip of the surface (friction)" value={mu} min={0.3} max={0.9} step={0.05} show={num(mu)} onChange={setMu} testId="toy-grip-mu" />
    </Toy>
  );
}

function DodgeToy() {
  const [fold, setFold] = useState(0);
  const [t, setT] = useState(0.5);
  const now = dodgePose(rad(fold), t);
  const least = leastAir(rad(fold));
  const touching = air(...now) < 0;
  return (
    <Toy
      id="dodge"
      goal="The arm has to swing past a post. Choose how far it folds its elbow first, so that nothing touches on the whole way. Move the second slider to look at every moment."
      done={least > 0}
      meaning="The hand's goal was never the problem, the way there was. An arm has to be checked at every moment, and the forearm counts as much as the hand. Module 9 teaches a program to find such a way by itself."
      reading={
        <>
          {touching ? "Right now the arm touches the post." : "Right now the arm is free."} {least > 0 ? `On the whole way it keeps ${num(least * 100, 1)} cm of air.` : "Somewhere on the way it hits."}
        </>
      }
      picture={
        <Scene box={[-0.85, -1.0, 1.85, 1.3]} label={touching ? "The arm touches the post" : "The arm on its way past the post"}>
          {[0, 1].map((end) => (
            <ArmLines key={end} q1={dodgePose(0, end)[0]} q2={0} faint />
          ))}
          <circle cx={POST.at[0]} cy={-POST.at[1]} r={POST.r} style={{ fill: touching ? FAIL : MID }} />
          <ArmLines q1={now[0]} q2={now[1]} />
        </Scene>
      }
    >
      <Slider label="Fold the elbow by" value={fold} min={-140} max={140} step={5} show={`${num(fold, 0)}°`} onChange={setFold} testId="toy-dodge-fold" />
      <Slider label="Where on the way" value={t} min={0} max={1} step={0.01} show={`${num(t * 100, 0)} %`} onChange={setT} testId="toy-dodge-t" />
    </Toy>
  );
}

function LookToy() {
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [up, setUp] = useState(90);
  const p = lookAt(x / 100, y / 100, up / 100);
  const gap = Math.hypot(p.u - LOOK.w / 2, p.v - LOOK.h / 2);
  const done = framed(p);
  const half = LOOK.want / 2;
  return (
    <Toy
      id="look"
      goal="This is what the camera on the wrist sees. Move the camera until the box fills the dashed square. You don't need to know where the box is."
      done={done}
      meaning="You steered by the picture alone. The box always slid the other way, and the closer you were, the faster it slid. Module 10 writes that down as a rule, and then the arm does it by itself."
      reading={
        <>
          The box is {num(gap, 0)} pixels from the middle and {num(p.side, 0)} pixels wide. The square is {LOOK.want} wide.
        </>
      }
      picture={
        <Scene box={[0, 0, LOOK.w, LOOK.h]} label={done ? "The box fills the dashed square" : "The camera's picture, with the box outside the dashed square"}>
          <rect x={p.u - p.side / 2} y={p.v - p.side / 2} width={p.side} height={p.side} style={{ fill: "var(--iso-top)", stroke: HI }} strokeWidth={6} />
          <rect x={LOOK.w / 2 - half} y={LOOK.h / 2 - half} width={LOOK.want} height={LOOK.want} style={{ stroke: SIGNAL }} fill="none" strokeWidth={5} strokeDasharray="18 12" />
          <rect x={3} y={3} width={LOOK.w - 6} height={LOOK.h - 6} style={{ stroke: MID }} fill="none" strokeWidth={6} />
        </Scene>
      }
    >
      <Slider label="Camera left and right" value={x} min={-40} max={40} show={`${num(x, 0)} cm`} onChange={setX} testId="toy-look-x" />
      <Slider label="Camera back and forth" value={y} min={-30} max={30} show={`${num(y, 0)} cm`} onChange={setY} testId="toy-look-y" />
      <Slider label="Height above the box" value={up} min={30} max={100} show={`${num(up, 0)} cm`} onChange={setUp} testId="toy-look-z" />
    </Toy>
  );
}

function OverrideToy() {
  const [percent, setPercent] = useState(100);
  const [t, setT] = useState(0.5);
  const peak = handPeak(percent);
  const ghost = [0, 0.25, 0.5, 0.75, 1].map((u) => rad(20) + SWING.angle * smooth(u));
  return (
    <Toy
      id="override"
      goal="The first run on a real arm. People stand close, so the hand may not go faster than 25 cm per second. Set the speed slider as high as that allows. The second slider shows the move."
      done={goodOverride(percent)}
      meaning="The path is the same at any setting, only the clock runs slower. So a wrong turn shows up while there is still time to press the red button. Module 11 gets your code ready for that moment."
      reading={
        <>
          The hand reaches {num(peak * 100, 0)} cm per second. The move takes {num((SWING.seconds * 100) / percent, 1)} s.
        </>
      }
      picture={
        <Scene box={[-0.85, -1.0, 1.85, 1.15]} label={`The arm on its swing, the hand reaches ${num(peak * 100, 0)} cm per second`}>
          {ghost.map((q) => (
            <ArmLines key={q} q1={q} q2={0} faint />
          ))}
          <ArmLines q1={rad(20) + SWING.angle * smooth(t)} q2={0} />
        </Scene>
      }
    >
      <Slider label="Speed" value={percent} min={5} max={100} show={`${percent} %`} onChange={setPercent} testId="toy-override-speed" />
      <Slider label="Where on the way" value={t} min={0} max={1} step={0.01} show={`${num((t * SWING.seconds * 100) / percent, 1)} s`} onChange={setT} testId="toy-override-t" />
    </Toy>
  );
}

function AskToy() {
  const [every, setEvery] = useState(50);
  const [k, setK] = useState(30);
  const at = copyAt(k, every);
  const pose = reach(at, true);
  const way = Array.from({ length: k + 1 }, (_, i) => copyAt(i, every));
  const off = copyOff(every);
  return (
    <Toy
      id="ask"
      goal="The arm copies a move that Rosa showed it. Each step leans 3 mm to the same side. Rosa can put the hand right again, but she has little time. Ask her as rarely as possible, and never let the hand get more than 2.5 cm off."
      done={goodAsking(every)}
      meaning="No single step looked wrong, and still the hand would have missed the box. Small errors add up when a copy drives by itself. Module 12 shows how an arm learns from a person, and how it learns to get back on its way without one."
      reading={
        <>
          The hand gets up to {num(off * 100, 1)} cm off. Rosa is asked {questions(every) === 1 ? "once" : `${questions(every)} times`}.
        </>
      }
      picture={
        <Scene box={[-0.2, -1.0, 1.15, 1.2]} label={`The hand on its way to the box, at most ${num(off * 100, 1)} cm off the line`}>
          <path d={line([COPY.from, COPY.to])} style={{ stroke: MID }} strokeWidth={0.01} strokeDasharray="0.03 0.02" fill="none" />
          <rect x={COPY.to[0] - 0.04} y={-COPY.to[1] - 0.04} width={0.08} height={0.08} fill="none" style={{ stroke: HI }} strokeWidth={0.012} />
          {pose && <ArmLines q1={pose[0]} q2={pose[1]} />}
          <path d={line(way)} style={{ stroke: off > COPY.allowed ? FAIL : SIGNAL }} strokeWidth={0.014} fill="none" />
        </Scene>
      }
    >
      <Slider label="Ask Rosa after every" value={every} min={1} max={50} show={`${every} ${every === 1 ? "step" : "steps"}`} onChange={setEvery} testId="toy-ask-every" />
      <Slider label="Where on the way" value={k} min={0} max={50} show={`step ${k}`} onChange={setK} testId="toy-ask-t" />
    </Toy>
  );
}

const HEAP_COLOURS = [SIGNAL, HI, C2];

function SortToy() {
  const [cut, setCut] = useState(0);
  const [gap, setGap] = useState(20);
  const heaps = sorted(cut / 100, gap / 100);
  return (
    <Toy
      id="sort"
      goal="The camera looks at three boxes from the side and gives only points. Get exactly three heaps, one for each box, and nothing of the table."
      done={goodSorting(cut / 100, gap / 100)}
      meaning="The arm doesn't see boxes. It sees places. First you decide what is table, then how close two points must be to belong together. Module 13 does this with thousands of points, and finds the table by itself even when it is slanted."
      reading={
        <>
          {heaps.length === 0 ? "No points are left." : heaps.length === 1 ? "1 heap." : `${heaps.length} heaps.`} {heaps.flat().length} of {SEEN.length} points are above the cut.
        </>
      }
      picture={
        <Scene box={[-0.06, -0.24, 1.12, 0.34]} label={`Points of a table with three boxes, sorted into ${heaps.length} heaps`}>
          <path d={line([[-0.03, cut / 100], [1.03, cut / 100]])} style={{ stroke: FAIL }} strokeWidth={0.004} strokeDasharray="0.02 0.015" fill="none" />
          {SEEN.map((p) => {
            const heap = heaps.findIndex((h) => h.includes(p));
            return <circle key={p[0]} cx={p[0]} cy={-p[1]} r={0.007} style={{ fill: heap < 0 ? MID : HEAP_COLOURS[heap % HEAP_COLOURS.length] }} />;
          })}
        </Scene>
      }
    >
      <Slider label="Cut the table off at" value={cut} min={0} max={20} show={`${cut} cm`} onChange={setCut} testId="toy-sort-cut" />
      <Slider label="Points belong together up to" value={gap} min={1} max={20} show={`${gap} cm apart`} onChange={setGap} testId="toy-sort-gap" />
    </Toy>
  );
}

function NearToy() {
  const [tenths, setTenths] = useState(20);
  const [share, setShare] = useState(100);
  const speed = tenths / 10;
  const t = (restAfter(speed) * share) / 100;
  const now = meeting(speed, t);
  const end = meeting(speed, restAfter(speed)).gap;
  const person = VISIT.seen - now.person;
  const met = now.gap <= 0;
  return (
    <Toy
      id="near"
      goal="The scanner sees a person 1.5 m away. They walk on, and the arm brakes. Find the highest speed at which 20 cm are still left when the arm stands still."
      done={goodVisit(speed)}
      meaning="The person walks on the whole time, so their part of the way is larger than the arm's. A faster arm brakes for longer, and that gives them more time. Module 14 works this out, and also what to do when a touch can't be ruled out."
      reading={
        <>
          After {num(t, 2)} s the arm has come {num(now.arm * 100, 0)} cm and the person {num(now.person * 100, 0)} cm. When the arm stands still, {end <= 0 ? "they have already met" : `${num(end * 100, 0)} cm are left`}.
        </>
      }
      picture={
        <Scene box={[-0.3, -0.62, 2.1, 0.74]} label={met ? "The person has reached the arm before it stands still" : `Arm and person with ${num(now.gap * 100, 0)} cm between them`}>
          <path d={line([[-0.25, 0], [1.75, 0]])} style={{ stroke: FAINT }} strokeWidth={0.01} fill="none" />
          <path d={line([[0, 0.03], [0, 0.4]])} style={{ stroke: MID }} strokeWidth={0.008} strokeDasharray="0.03 0.02" fill="none" />
          <path d={line([[-0.25, 0.2], [now.arm, 0.2]])} style={{ stroke: HI }} strokeWidth={0.06} fill="none" />
          <path d={line([[now.arm, 0.12], [now.arm, 0.28]])} style={{ stroke: HI }} strokeWidth={0.02} fill="none" />
          <path d={line([[person + 0.05, 0], [person + 0.05, 0.38]])} style={{ stroke: met ? FAIL : SIGNAL }} strokeWidth={0.1} strokeLinecap="round" fill="none" />
          <circle cx={person + 0.05} cy={-0.52} r={0.06} style={{ fill: met ? FAIL : SIGNAL }} />
        </Scene>
      }
    >
      <Slider label="Speed of the arm" value={tenths} min={1} max={20} show={`${num(speed, 1)} m/s`} onChange={setTenths} testId="toy-near-speed" />
      <Slider label="Watch it happen" value={share} min={0} max={100} show={`${num(t, 2)} s`} onChange={setShare} testId="toy-near-t" />
    </Toy>
  );
}

function SpareToy() {
  const [turn, setTurn] = useState(0);
  const arm = spareArm(turn) ?? [];
  const room = sparest(arm);
  return (
    <Toy
      id="spare"
      goal="The hand holds a cup of paint and must not move. One joint is to spare, so the elbows can. Find a pose in which the whole arm keeps 6 cm from the middle of both posts."
      done={goodElbow(turn)}
      meaning="The cup never moved. An arm with more joints than the job needs has a whole range of poses for the same place of the hand. Module 15 uses that to keep away from posts, from stops, and from people's ribs."
      reading={<>The arm is {num(room * 100, 0)} cm from the middle of the nearest post. The cup has moved by 0 cm.</>}
      picture={
        <Scene box={[-0.35, -0.95, 1.35, 1.05]} label={`An arm with three links, ${num(room * 100, 0)} cm from the nearest post`}>
          {SPARE.posts.map(([x, y]) => (
            <circle key={`${x}`} cx={x} cy={-y} r={0.035} style={{ fill: room < SPARE.clear ? FAIL : MID }} />
          ))}
          {arm.slice(1).map((p, i) => (
            <path key={i} d={line([arm[i], p])} style={{ stroke: [C1, C2, CQ][i] }} strokeWidth={0.035} strokeLinecap="round" />
          ))}
          {arm.slice(0, 3).map((p, i) => (
            <circle key={i} cx={p[0]} cy={-p[1]} r={0.026} style={{ fill: HI }} />
          ))}
          <circle cx={SPARE.cup[0]} cy={-SPARE.cup[1]} r={0.045} fill="none" style={{ stroke: HI }} strokeWidth={0.016} />
        </Scene>
      }
    >
      <Slider label="Direction of the last link" value={turn} min={-40} max={125} show={`${turn}°`} onChange={setTurn} testId="toy-spare-turn" />
    </Toy>
  );
}

const TOYS: Record<ToyId, () => ReactNode> = { turn: TurnToy, hand: HandToy, speed: SpeedToy, reach: ReachToy, time: TimeToy, weight: WeightToy, spring: SpringToy, grip: GripToy, dodge: DodgeToy, look: LookToy, override: OverrideToy, ask: AskToy, sort: SortToy, near: NearToy, spare: SpareToy };

export default function PlayFirst({ toy }: { toy: ToyId }) {
  const T = TOYS[toy];
  return <T />;
}
