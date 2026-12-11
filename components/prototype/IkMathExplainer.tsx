"use client";
// The maths of two-link inverse kinematics, tied to a picture you can move: put the box
// anywhere with two sliders and step through finding the elbow (where two circles cross),
// the elbow angle (law of cosines) and the shoulder angle (atan2). Every number on screen
// comes from the same formulas the lesson's solution uses. Colours reuse the .iso palette.
import { useId, useState, type ReactNode } from "react";

type Props = {
  lengths: [number, number];
  /** Where the box starts (metres). */
  start?: [number, number];
  onStep?: (step: number) => void;
};

const STEPS = ["Where can the elbow be?", "Two answers", "The elbow angle", "The shoulder angle"] as const;
const D = 180 / Math.PI;
const f3 = (v: number) => (Math.abs(v) < 5e-4 ? 0 : v).toFixed(3).replace("-", "−");
const f2 = (v: number) => (Math.abs(v) < 5e-3 ? 0 : v).toFixed(2).replace("-", "−");
const fd = (v: number) => `${(Math.abs(v) < 0.05 ? 0 : v).toFixed(1)}°`.replace("-", "−");

/** Where circles (0,0,r0) and (p,r1) cross: zero, one or two points. */
function crossings(r0: number, p: [number, number], r1: number): [number, number][] {
  const d = Math.hypot(p[0], p[1]);
  if (d < 1e-9 || d > r0 + r1 + 1e-9 || d < Math.abs(r0 - r1) - 1e-9) return [];
  const a = (r0 * r0 - r1 * r1 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r0 * r0 - a * a));
  const ux = p[0] / d;
  const uy = p[1] / d;
  const m: [number, number] = [a * ux, a * uy];
  if (h < 1e-6) return [m];
  return [
    [m[0] - h * uy, m[1] + h * ux],
    [m[0] + h * uy, m[1] - h * ux],
  ];
}

export default function IkMathExplainer({ lengths, start = [0.6, 0.3], onStep }: Props) {
  const ids = useId();
  const [L1, L2] = lengths;
  const [p, setP] = useState<[number, number]>(start);
  const [step, setStep] = useState(0);
  const go = (s: number) => {
    setStep(s);
    onStep?.(s);
  };

  const [x, y] = p;
  const r2 = x * x + y * y;
  const c2 = (r2 - L1 * L1 - L2 * L2) / (2 * L1 * L2);
  const reachable = c2 <= 1 + 1e-9 && c2 >= -1 - 1e-9;
  const q2 = reachable ? Math.acos(Math.max(-1, Math.min(1, c2))) : NaN;
  const toBox = Math.atan2(y, x);
  const beta = reachable ? Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2)) : NaN;
  const q1 = toBox - beta;
  // The elbow for q2 > 0 is the crossing on the clockwise side of the base-to-box line.
  const elbows = crossings(L1, p, L2);
  const elbowPos: [number, number] | null = reachable ? [L1 * Math.cos(q1), L1 * Math.sin(q1)] : null;
  const elbowNeg: [number, number] | null = reachable ? [L1 * Math.cos(toBox + beta), L1 * Math.sin(toBox + beta)] : null;

  const span = L1 + L2 + 0.18;
  const P = (a: [number, number]) => `${a[0]},${-a[1]}`;
  const seg = (a: [number, number], b: [number, number]) => `M${P(a)}L${P(b)}`;
  const text = (at: [number, number], t: string, anchor: "start" | "middle" | "end", colour: string, key: string) => (
    <text key={key} x={at[0]} y={-at[1]} textAnchor={anchor} dominantBaseline="middle" fontSize={0.055} style={{ fill: colour }}>
      {t}
    </text>
  );
  const arc = (c: [number, number], r: number, a: number, b: number) => {
    if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(b - a) < 1e-3) return "";
    const n = Math.max(6, Math.ceil(Math.abs(b - a) / 0.08));
    return `M${Array.from({ length: n + 1 }, (_, i) => {
      const u = a + ((b - a) * i) / n;
      return `${(c[0] + r * Math.cos(u)).toFixed(4)},${(-(c[1] + r * Math.sin(u))).toFixed(4)}`;
    }).join("L")}`;
  };
  const col1 = "var(--iso-col1)";
  const col2 = "var(--iso-col2)";
  const colQ = "var(--iso-q)";
  const hi = "var(--iso-hi)";

  const overlay: ReactNode[] = [];
  const arm = (e: [number, number], k: string, faint = false) => (
    <g key={k} opacity={faint ? 0.35 : 1}>
      <path d={seg([0, 0], e)} style={{ stroke: col1 }} strokeWidth={0.035} strokeLinecap="round" />
      <path d={seg(e, p)} style={{ stroke: col2 }} strokeWidth={0.03} strokeLinecap="round" />
      <circle cx={e[0]} cy={-e[1]} r={0.022} style={{ fill: hi }} />
    </g>
  );
  if (step <= 1) {
    overlay.push(
      <circle key="c1" cx={0} cy={0} r={L1} fill="none" style={{ stroke: col1 }} strokeWidth={0.008} strokeDasharray="0.03 0.02" />,
      <circle key="c2" cx={x} cy={-y} r={L2} fill="none" style={{ stroke: col2 }} strokeWidth={0.008} strokeDasharray="0.03 0.02" />,
      text([-L1 * 0.72, -L1 * 0.72], `${L1} m from the base`, "middle", col1, "t1"),
      text([x, y - L2 - 0.06], `${L2} m from the box`, "middle", col2, "t2"),
    );
    if (step === 1) {
      elbows.forEach((e, i) => overlay.push(arm(e, `arm${i}`)));
    } else {
      elbows.forEach((e, i) => overlay.push(<circle key={`x${i}`} cx={e[0]} cy={-e[1]} r={0.03} fill="none" style={{ stroke: hi }} strokeWidth={0.01} />));
    }
  }
  if (step === 2 && elbowPos) {
    overlay.push(
      arm(elbowPos, "arm"),
      <path key="r" d={seg([0, 0], p)} style={{ stroke: "var(--iso-mid)" }} strokeWidth={0.008} strokeDasharray="0.02 0.02" />,
      text([x / 2 + 0.05 * Math.sin(toBox), y / 2 - 0.05 * Math.cos(toBox)], `r = ${f3(Math.sqrt(r2))}`, "middle", "var(--iso-mid)", "rl"),
      <path key="q2" d={arc(elbowPos, 0.12, q1, q1 + q2)} fill="none" style={{ stroke: colQ }} strokeWidth={0.008} />,
      text([elbowPos[0] + 0.18 * Math.cos(q1 + q2 / 2), elbowPos[1] + 0.18 * Math.sin(q1 + q2 / 2)], "q2", "middle", colQ, "q2l"),
      <path key="ext" d={seg(elbowPos, [elbowPos[0] + 0.2 * Math.cos(q1), elbowPos[1] + 0.2 * Math.sin(q1)])} style={{ stroke: col1 }} strokeWidth={0.006} strokeDasharray="0.02 0.02" />,
    );
  }
  if (step === 3 && elbowPos) {
    overlay.push(
      arm(elbowPos, "arm"),
      <path key="r" d={seg([0, 0], p)} style={{ stroke: "var(--iso-mid)" }} strokeWidth={0.008} strokeDasharray="0.02 0.02" />,
      <path key="box" d={arc([0, 0], 0.4, 0, toBox)} fill="none" style={{ stroke: "var(--iso-mid)" }} strokeWidth={0.008} />,
      text([0.4 * Math.cos(toBox + 0.15), 0.4 * Math.sin(toBox + 0.15)], "atan2(y, x)", "end", "var(--iso-mid)", "tb"),
      <path key="beta" d={arc([0, 0], 0.28, q1, toBox)} fill="none" style={{ stroke: col2 }} strokeWidth={0.008} />,
      text([0.33 * Math.cos((q1 + toBox) / 2), 0.33 * Math.sin((q1 + toBox) / 2)], "β", "middle", col2, "bl"),
      <path key="q1" d={arc([0, 0], 0.16, 0, q1)} fill="none" style={{ stroke: colQ }} strokeWidth={0.008} />,
      text([0.21 * Math.cos(q1 / 2), 0.21 * Math.sin(q1 / 2) + (q1 < 0 ? -0.05 : 0.05)], "q1", "middle", colQ, "q1l"),
    );
  }

  const notes: { note: string; text: ReactNode }[] = [
    {
      note: `The elbow is always ${L1} m from the base, so it is somewhere on the blue circle. It is also ${L2} m from the box, so it is on the orange circle too. It must be where they cross.`,
      text: reachable ? (
        <>The circles cross at {elbows.length === 1 ? "one point" : "two points"}.</>
      ) : (
        <>The circles do not meet: the box is out of reach.</>
      ),
    },
    {
      note: "Each crossing is one place for the elbow, so one arm shape. Most boxes have two: the elbow bent one way, or the other. Move the box to the edge of the reach and they merge into one.",
      text: reachable ? <>{elbows.length === 1 ? "One shape: the arm is straight or folded flat." : "Two shapes reach the same box."}</> : <>No shape reaches the box.</>,
    },
    {
      note: "The base, elbow and box make a triangle with sides L1, L2 and r. The law of cosines gives the elbow angle. Above 1 or below −1 means no triangle: out of reach.",
      text: (
        <>
          cos q2 = (x² + y² − L1² − L2²) / (2 L1 L2) = ({f2(x)}² + {f2(y)}² − {L1}² − {L2}²) / {f2(2 * L1 * L2)} = <strong>{f3(c2)}</strong>
          {reachable ? (
            <>
              {" "}
              → q2 = ±acos({f3(c2)}) = <strong style={{ color: colQ }}>±{fd(q2 * D)}</strong>
            </>
          ) : (
            <strong> → out of reach</strong>
          )}
        </>
      ),
    },
    {
      note: "Aim the shoulder at the box (atan2), then take off the angle β that the bent forearm adds. atan2 knows which side of the base the box is on; atan(y / x) does not.",
      text: reachable ? (
        <>
          q1 = atan2(y, x) − β = {fd(toBox * D)} − <span style={{ color: col2 }}>{fd(beta * D)}</span> = <strong style={{ color: colQ }}>{fd(q1 * D)}</strong>, with β = atan2(L2 sin q2, L1 + L2 cos q2)
        </>
      ) : (
        <>Out of reach: no angle to aim at.</>
      ),
    },
  ];

  return (
    <div className="iso rounded-lg border border-rule p-3" data-testid="ik-explainer" data-step={step} data-reachable={reachable ? "" : undefined}>
      <p className="text-sm font-semibold text-slate-100">The maths, one step at a time. Move the box and watch the answer change.</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,300px)_1fr]">
        <svg viewBox={`${-span} ${-span} ${2 * span} ${2 * span}`} className="mx-auto block aspect-square w-full max-w-[300px]" role="img" aria-label={`Step ${step + 1}: ${STEPS[step]}. ${notes[step].note}`}>
          <circle cx={0} cy={0} r={L1 + L2} fill="none" style={{ stroke: "var(--iso-faint)" }} strokeWidth={0.004} />
          <circle cx={0} cy={0} r={Math.abs(L1 - L2)} fill="none" style={{ stroke: "var(--iso-faint)" }} strokeWidth={0.004} />
          <path d={`M${-span} 0H${span}M0 ${-span}V${span}`} style={{ stroke: "var(--iso-lo)" }} strokeWidth={0.004} />
          {text([span - 0.06, 0.05], "x", "middle", "var(--iso-mid)", "ax")}
          {text([0.05, span - 0.06], "y", "middle", "var(--iso-mid)", "ay")}
          {overlay}
          {step >= 2 && elbowNeg && arm(elbowNeg, "other", true)}
          <circle cx={0} cy={0} r={0.03} style={{ fill: hi }} />
          <rect x={x - 0.03} y={-y - 0.03} width={0.06} height={0.06} rx={0.008} style={{ fill: "var(--dj-signal)", stroke: hi }} strokeWidth={0.006} />
        </svg>
        <div>
          <ol className="flex flex-wrap gap-1.5" aria-label="Steps of the maths">
            {STEPS.map((s, i) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === step ? "step" : undefined}
                  data-testid={`ik-explainer-step-${i}`}
                  className={`rounded border px-2 py-1 text-xs ${i === step ? "border-signal bg-signal/10 text-ink" : "border-slate-700 text-slate-300 hover:border-slate-500"}`}
                >
                  {i + 1}. {s}
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-slate-200">{notes[step].note}</p>
          <p className="num mt-2 text-sm text-slate-100" data-testid="ik-explainer-formula">
            {notes[step].text}
          </p>
          <div className="mt-3 space-y-2">
            {(["x", "y"] as const).map((name, i) => (
              <div key={name}>
                <label htmlFor={`${ids}-${name}`} className="flex justify-between text-xs text-slate-300">
                  <span>Box {name}</span>
                  <span className="num text-slate-100">{f2(p[i])} m</span>
                </label>
                <input
                  id={`${ids}-${name}`}
                  type="range"
                  min={-1}
                  max={1}
                  step={0.01}
                  value={p[i]}
                  data-testid={`ik-explainer-${name}`}
                  onChange={(ev) => {
                    const v = Number(ev.currentTarget.value);
                    setP(i === 0 ? [v, p[1]] : [p[0], v]);
                  }}
                  className="w-full accent-[var(--dj-signal)]"
                />
              </div>
            ))}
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
