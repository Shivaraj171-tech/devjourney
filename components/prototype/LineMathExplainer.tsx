"use client";
// The maths of straight-line moves, tied to a picture you can move: slide the hand along
// the move and compare turning the joints evenly (an arc), splitting the line into
// waypoints (each one through inverse kinematics), and what happens between waypoints.
// Every number on screen comes from the same formulas the lesson's solution uses.
import { useId, useState, type ReactNode } from "react";

type Pt = [number, number];
type Props = {
  lengths: [number, number];
  /** The line's two ends (metres). */
  from?: Pt;
  to?: Pt;
  onStep?: (step: number) => void;
};

const STEPS = ["Turn the joints evenly", "Split the line", "Between the waypoints"] as const;
const D = 180 / Math.PI;
const f2 = (v: number) => (Math.abs(v) < 5e-3 ? 0 : v).toFixed(2).replace("-", "−");
const fd = (v: number) => `${(Math.abs(v) < 0.05 ? 0 : v).toFixed(1)}°`.replace("-", "−");
const mm = (v: number) => `${v * 1000 < 10 ? (v * 1000).toFixed(1) : Math.round(v * 1000)} mm`;

export default function LineMathExplainer({ lengths, from = [0.7, 0.1], to = [0.1, 0.7], onStep }: Props) {
  const ids = useId();
  const [L1, L2] = lengths;
  const [step, setStep] = useState(0);
  const [s, setS] = useState(0.5);
  const [n, setN] = useState(4);
  const go = (k: number) => {
    setStep(k);
    onStep?.(k);
  };

  const fwd = (q: Pt): Pt => [L1 * Math.cos(q[0]) + L2 * Math.cos(q[0] + q[1]), L1 * Math.sin(q[0]) + L2 * Math.sin(q[0] + q[1])];
  const inv = (p: Pt): Pt => {
    const c2 = Math.max(-1, Math.min(1, (p[0] * p[0] + p[1] * p[1] - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
    const q2 = Math.acos(c2);
    return [Math.atan2(p[1], p[0]) - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2)), q2];
  };
  const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const offLine = (p: Pt) => Math.abs((p[0] - from[0]) * (to[1] - from[1]) - (p[1] - from[1]) * (to[0] - from[0])) / len;

  const qa = inv(from);
  const qb = inv(to);
  const waypoints = Array.from({ length: n + 1 }, (_, i) => inv(lerp(from, to, i / n)));
  /** The pose at fraction t of the whole move, for each way of moving. */
  const evenly = (t: number): Pt => lerp(qa, qb, t);
  const split = (t: number): Pt => inv(lerp(from, to, t));
  const hops = (t: number): Pt => {
    const u = Math.min(n - 1e-9, Math.max(0, t * n));
    const i = Math.floor(u);
    return lerp(waypoints[i], waypoints[i + 1], u - i);
  };
  const way = [evenly, split, hops][step];
  const q = way(s);
  const hand = fwd(q);
  const path = Array.from({ length: 121 }, (_, i) => fwd(way(i / 120)));
  const worst = Math.max(...path.map(offLine));

  const span = L1 + L2 + 0.12;
  const P = (a: Pt) => `${a[0].toFixed(4)},${(-a[1]).toFixed(4)}`;
  const poly = (pts: Pt[]) => `M${pts.map(P).join("L")}`;
  const text = (at: Pt, t: string, anchor: "start" | "middle" | "end", colour: string, key: string) => (
    <text key={key} x={at[0]} y={-at[1]} textAnchor={anchor} dominantBaseline="middle" fontSize={0.055} style={{ fill: colour }}>
      {t}
    </text>
  );
  const col1 = "var(--iso-col1)";
  const col2 = "var(--iso-col2)";
  const colQ = "var(--iso-q)";
  const hi = "var(--iso-hi)";
  const elbow: Pt = [L1 * Math.cos(q[0]), L1 * Math.sin(q[0])];

  const overlay: ReactNode[] = [<path key="path" d={poly(path)} fill="none" style={{ stroke: colQ }} strokeWidth={0.012} strokeLinejoin="round" />];
  if (step >= 1) waypoints.forEach((w, i) => overlay.push(<circle key={`w${i}`} cx={fwd(w)[0]} cy={-fwd(w)[1]} r={0.018} style={{ fill: hi }} />));

  const notes: { note: string; text: ReactNode }[] = [
    {
      note: "Start from A's angles and turn both joints evenly to B's. Here the elbow is 77° at both ends, so it never changes, and the hand sweeps round a circle that bulges past the line.",
      text: (
        <>
          q = q<sub>A</sub> + s (q<sub>B</sub> − q<sub>A</sub>) = ({fd(q[0] * D)}, {fd(q[1] * D)}) → hand at ({f2(hand[0])}, {f2(hand[1])}), <strong style={{ color: colQ }}>{mm(offLine(hand))}</strong> off the line
        </>
      ),
    },
    {
      note: "Split the line instead: the point a fraction s of the way is A + s (B − A). Ask inverse kinematics for the angles at that point. Every such point is exactly on the line; the dots are the waypoints for the number of pieces below.",
      text: (
        <>
          P = A + s (B − A) = ({f2(hand[0])}, {f2(hand[1])}) → inverse → q = ({fd(q[0] * D)}, <strong style={{ color: colQ }}>{fd(q[1] * D)}</strong>)
        </>
      ),
    },
    {
      note: "Between two waypoints the controller turns the joints evenly again, so each hop curves a little. More pieces make each hop shorter, and the curve hugs the line.",
      text: (
        <>
          {n} {n === 1 ? "piece" : "pieces"}, {n + 1} waypoints: the hand wanders up to <strong style={{ color: colQ }}>{mm(worst)}</strong> from the line
        </>
      ),
    },
  ];

  return (
    <div className="iso rounded-lg border border-rule p-3" data-testid="line-explainer" data-step={step}>
      <p className="text-sm font-semibold text-slate-100">The maths, one step at a time. Slide the hand along the move and watch its path.</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,300px)_1fr]">
        <svg viewBox={`${-0.25} ${-span} ${span + 0.25} ${span + 0.45}`} className="mx-auto block aspect-square w-full max-w-[300px]" role="img" aria-label={`Step ${step + 1}: ${STEPS[step]}. ${notes[step].note}`}>
          <circle cx={0} cy={0} r={L1 + L2} fill="none" style={{ stroke: "var(--iso-faint)" }} strokeWidth={0.004} />
          <path d={`M-0.25 0H${span}M0 0.45V${-span}`} style={{ stroke: "var(--iso-lo)" }} strokeWidth={0.004} />
          <path d={poly([from, to])} style={{ stroke: "var(--iso-mid)" }} strokeWidth={0.008} strokeDasharray="0.02 0.015" />
          {text([from[0] + 0.05, from[1] - 0.04], "A", "start", "var(--iso-mid)", "A")}
          {text([to[0] + 0.05, to[1] + 0.03], "B", "start", "var(--iso-mid)", "B")}
          {overlay}
          <path d={poly([[0, 0], elbow])} style={{ stroke: col1 }} strokeWidth={0.035} strokeLinecap="round" />
          <path d={poly([elbow, hand])} style={{ stroke: col2 }} strokeWidth={0.03} strokeLinecap="round" />
          <circle cx={elbow[0]} cy={-elbow[1]} r={0.022} style={{ fill: hi }} />
          <circle cx={0} cy={0} r={0.03} style={{ fill: hi }} />
          <circle cx={hand[0]} cy={-hand[1]} r={0.028} fill="none" style={{ stroke: "var(--dj-signal)" }} strokeWidth={0.012} />
        </svg>
        <div>
          <ol className="flex flex-wrap gap-1.5" aria-label="Steps of the maths">
            {STEPS.map((label, i) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === step ? "step" : undefined}
                  data-testid={`line-explainer-step-${i}`}
                  className={`rounded border px-2 py-1 text-xs ${i === step ? "border-signal bg-signal/10 text-ink" : "border-slate-700 text-slate-300 hover:border-slate-500"}`}
                >
                  {i + 1}. {label}
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-slate-200">{notes[step].note}</p>
          <p className="num mt-2 text-sm text-slate-100" data-testid="line-explainer-formula">
            {notes[step].text}
          </p>
          <div className="mt-3 space-y-2">
            <div>
              <label htmlFor={`${ids}-s`} className="flex justify-between text-xs text-slate-300">
                <span>How far along the move, s</span>
                <span className="num text-slate-100">{f2(s)}</span>
              </label>
              <input id={`${ids}-s`} type="range" min={0} max={1} step={0.01} value={s} data-testid="line-explainer-s" onChange={(e) => setS(Number(e.currentTarget.value))} className="w-full accent-[var(--dj-signal)]" />
            </div>
            {step >= 1 && (
              <div>
                <label htmlFor={`${ids}-n`} className="flex justify-between text-xs text-slate-300">
                  <span>Pieces the line is cut into</span>
                  <span className="num text-slate-100">{n}</span>
                </label>
                <input id={`${ids}-n`} type="range" min={1} max={20} step={1} value={n} data-testid="line-explainer-n" onChange={(e) => setN(Number(e.currentTarget.value))} className="w-full accent-[var(--dj-signal)]" />
              </div>
            )}
          </div>
          <div className="mt-3 flex gap-2">
            <button type="button" className="rounded border border-slate-600 px-3 py-1 text-sm text-slate-100 disabled:opacity-40" disabled={step === 0} onClick={() => go(step - 1)}>
              Back
            </button>
            <button type="button" className="rounded border border-slate-600 px-3 py-1 text-sm text-slate-100 disabled:opacity-40" disabled={step === STEPS.length - 1} onClick={() => go(step + 1)}>
              Next step
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
