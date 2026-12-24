"use client";
// The maths of two-link forward kinematics, tied to a picture you can move: four short
// steps (the upper arm's shadows, the forearm's direction, the forearm's shadows, add them
// up). Each step draws its part on the arm and fills the formula in with the live numbers,
// so every symbol points at something on screen. Colours reuse the .iso palette: upper arm
// in --iso-col1, forearm in --iso-col2, angles in --iso-q.
import { useId, useState, type ReactNode } from "react";

type Props = {
  lengths: [number, number];
  /** Starting angles in degrees. */
  start?: [number, number];
  /** Called with the step index (0-based) each time the learner opens a step. */
  onStep?: (step: number) => void;
};

const STEPS = ["The upper arm", "Which way the forearm points", "The forearm", "Add them up"] as const;

const R = Math.PI / 180;
const f3 = (v: number) => (Math.abs(v) < 5e-4 ? 0 : v).toFixed(3).replace("-", "−");
const fd = (v: number) => `${Math.round(v)}°`.replace("-", "−");

/** Points along an arc of radius r about c, from angle a to b (radians). */
function arcPath(c: [number, number], r: number, a: number, b: number): string {
  if (Math.abs(b - a) < 1e-3) return "";
  const n = Math.max(6, Math.ceil(Math.abs(b - a) / 0.08));
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const u = a + ((b - a) * i) / n;
    return `${(c[0] + r * Math.cos(u)).toFixed(4)},${(-(c[1] + r * Math.sin(u))).toFixed(4)}`;
  });
  return `M${pts.join("L")}`;
}

export default function FkMathExplainer({ lengths, start = [30, 45], onStep }: Props) {
  const ids = useId();
  const [L1, L2] = lengths;
  const [q, setQ] = useState<[number, number]>(start);
  const [step, setStep] = useState(0);
  const go = (s: number) => {
    setStep(s);
    onStep?.(s);
  };

  const a1 = q[0] * R;
  const a12 = (q[0] + q[1]) * R;
  const e: [number, number] = [L1 * Math.cos(a1), L1 * Math.sin(a1)];
  const f: [number, number] = [L2 * Math.cos(a12), L2 * Math.sin(a12)];
  const t: [number, number] = [e[0] + f[0], e[1] + f[1]];

  const span = L1 + L2 + 0.18;
  const P = (p: [number, number]) => `${p[0]},${-p[1]}`;
  const seg = (a: [number, number], b: [number, number]) => `M${P(a)}L${P(b)}`;
  const label = (p: [number, number], text: string, anchor: "start" | "middle" | "end", colour: string, key: string) => (
    <text key={key} x={p[0]} y={-p[1]} textAnchor={anchor} dominantBaseline="middle" fontSize={0.055} style={{ fill: colour }}>
      {text}
    </text>
  );
  const col1 = "var(--iso-col1)";
  const col2 = "var(--iso-col2)";
  const colQ = "var(--iso-q)";
  const away = (v: number, d: number) => (v >= 0 ? d : -d);

  // What each step draws on top of the arm.
  const overlay: ReactNode[] = [];
  if (step === 0) {
    overlay.push(
      <path key="q1" d={arcPath([0, 0], 0.16, 0, a1)} fill="none" style={{ stroke: colQ }} strokeWidth={0.008} />,
      label([0.22 * Math.cos(a1 / 2), 0.22 * Math.sin(a1 / 2)], "q1", "middle", colQ, "q1l"),
      <path key="h" d={seg([0, 0], [e[0], 0])} style={{ stroke: col1 }} strokeWidth={0.012} strokeDasharray="0.03 0.02" />,
      <path key="v" d={seg([e[0], 0], e)} style={{ stroke: col1 }} strokeWidth={0.012} strokeDasharray="0.03 0.02" />,
      label([e[0] / 2, away(-e[1], 0.07)], "L1 cos q1", "middle", col1, "hl"),
      label([e[0] + away(e[0], 0.04), e[1] / 2], "L1 sin q1", e[0] >= 0 ? "start" : "end", col1, "vl"),
    );
  }
  if (step === 1) {
    const ext: [number, number] = [e[0] + 0.3 * Math.cos(a1), e[1] + 0.3 * Math.sin(a1)];
    const flat: [number, number] = [e[0] + 0.3, e[1]];
    overlay.push(
      <path key="ext" d={seg(e, ext)} style={{ stroke: col1 }} strokeWidth={0.008} strokeDasharray="0.02 0.02" />,
      <path key="flat" d={seg(e, flat)} style={{ stroke: "var(--iso-mid)" }} strokeWidth={0.006} strokeDasharray="0.02 0.02" />,
      <path key="q2" d={arcPath(e, 0.12, a1, a12)} fill="none" style={{ stroke: colQ }} strokeWidth={0.008} />,
      label([e[0] + 0.17 * Math.cos((a1 + a12) / 2), e[1] + 0.17 * Math.sin((a1 + a12) / 2)], "q2", "middle", colQ, "q2l"),
      <path key="q12" d={arcPath(e, 0.25, 0, a12)} fill="none" style={{ stroke: col2 }} strokeWidth={0.006} />,
      label([e[0] + 0.36 * Math.cos(a12 / 2), e[1] + 0.36 * Math.sin(a12 / 2)], "q1 + q2", "middle", col2, "q12l"),
    );
  }
  if (step === 2) {
    overlay.push(
      <path key="h" d={seg(e, [t[0], e[1]])} style={{ stroke: col2 }} strokeWidth={0.012} strokeDasharray="0.03 0.02" />,
      <path key="v" d={seg([t[0], e[1]], t)} style={{ stroke: col2 }} strokeWidth={0.012} strokeDasharray="0.03 0.02" />,
      label([(e[0] + t[0]) / 2, e[1] + away(-f[1], 0.07)], "L2 cos(q1+q2)", "middle", col2, "hl"),
      label([t[0] + away(f[0], 0.04), e[1] + f[1] / 2], "L2 sin(q1+q2)", f[0] >= 0 ? "start" : "end", col2, "vl"),
    );
  }
  if (step === 3) {
    overlay.push(
      <path key="x1" d={seg([0, 0], [e[0], 0])} style={{ stroke: col1 }} strokeWidth={0.016} />,
      <path key="x2" d={seg([e[0], 0], [t[0], 0])} style={{ stroke: col2 }} strokeWidth={0.016} />,
      <path key="y1" d={seg([t[0], 0], [t[0], e[1]])} style={{ stroke: col1 }} strokeWidth={0.016} />,
      <path key="y2" d={seg([t[0], e[1]], t)} style={{ stroke: col2 }} strokeWidth={0.016} />,
      <path key="drop" d={seg(t, [t[0], 0])} style={{ stroke: "var(--iso-mid)" }} strokeWidth={0.004} strokeDasharray="0.015 0.015" />,
      label([t[0] / 2, away(-t[1], 0.08)], `x = ${f3(t[0])}`, "middle", "var(--iso-hi)", "xl"),
      label([t[0] + away(t[0], 0.05), t[1] / 2], `y = ${f3(t[1])}`, t[0] >= 0 ? "start" : "end", "var(--iso-hi)", "yl"),
    );
  }

  const c1 = { color: col1 };
  const c2 = { color: col2 };
  const lines: { text: ReactNode; note: string }[] = [
    {
      note: "Walk L1 along the upper arm. Its shadow on the x axis is L1 cos q1 long, and its shadow on the y axis is L1 sin q1.",
      text: (
        <>
          elbow = (<span style={c1}>L1 cos q1</span>, <span style={c1}>L1 sin q1</span>) = ({L1} × cos {fd(q[0])}, {L1} × sin {fd(q[0])}) ={" "}
          <strong>
            ({f3(e[0])}, {f3(e[1])})
          </strong>
        </>
      ),
    },
    {
      note: "q2 is measured from the upper arm, not from the x axis. So, measured from the x axis, the forearm points at q1 + q2.",
      text: (
        <>
          forearm direction = q1 + q2 = {fd(q[0])} + {fd(q[1])} = <strong style={c2}>{fd(q[0] + q[1])}</strong>
        </>
      ),
    },
    {
      note: "The forearm is one more walk, L2 long, in that direction. It adds its own two shadows.",
      text: (
        <>
          forearm adds (<span style={c2}>L2 cos(q1+q2)</span>, <span style={c2}>L2 sin(q1+q2)</span>) = ({L2} × cos {fd(q[0] + q[1])}, {L2} × sin {fd(q[0] + q[1])}) ={" "}
          <strong>
            ({f3(f[0])}, {f3(f[1])})
          </strong>
        </>
      ),
    },
    {
      note: "The hand is where the second walk ends: add the shadows. This is the whole of forward() in Grabby's code.",
      text: (
        <>
          x = <span style={c1}>{f3(e[0])}</span> + <span style={c2}>{f3(f[0])}</span> = <strong>{f3(t[0])}</strong> · y = <span style={c1}>{f3(e[1])}</span> +{" "}
          <span style={c2}>{f3(f[1])}</span> = <strong>{f3(t[1])}</strong>
        </>
      ),
    },
  ];

  return (
    <div className="iso rounded-lg border border-rule p-3" data-testid="fk-explainer" data-step={step}>
      <p className="text-sm font-semibold text-slate-100">The maths, one step at a time. Move the joints and watch the numbers change.</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,300px)_1fr]">
        <svg viewBox={`${-span} ${-span} ${2 * span} ${2 * span}`} className="mx-auto block aspect-square w-full max-w-[300px]" role="img" aria-label={`Step ${step + 1}: ${STEPS[step]}. ${lines[step].note}`} data-testid="fk-explainer-svg">
          <circle cx={0} cy={0} r={L1 + L2} fill="none" style={{ stroke: "var(--iso-faint)" }} strokeWidth={0.004} />
          <path d={`M${-span} 0H${span}M0 ${-span}V${span}`} style={{ stroke: "var(--iso-lo)" }} strokeWidth={0.004} />
          {label([span - 0.06, 0.05], "x", "middle", "var(--iso-mid)", "ax")}
          {label([0.05, span - 0.06], "y", "middle", "var(--iso-mid)", "ay")}
          <path d={seg([0, 0], e)} style={{ stroke: col1 }} strokeWidth={0.035} strokeLinecap="round" opacity={step === 2 ? 0.45 : 1} />
          <path d={seg(e, t)} style={{ stroke: col2 }} strokeWidth={0.03} strokeLinecap="round" opacity={step === 0 ? 0.45 : 1} />
          <circle cx={0} cy={0} r={0.03} style={{ fill: "var(--iso-hi)" }} />
          <circle cx={e[0]} cy={-e[1]} r={0.022} style={{ fill: "var(--iso-hi)" }} />
          <circle cx={t[0]} cy={-t[1]} r={0.022} style={{ fill: "var(--iso-hi)" }} />
          {overlay}
        </svg>
        <div>
          <ol className="flex flex-wrap gap-1.5" aria-label="Steps of the maths">
            {STEPS.map((s, i) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === step ? "step" : undefined}
                  data-testid={`fk-explainer-step-${i}`}
                  className={`rounded border px-2 py-1 text-xs ${i === step ? "border-signal bg-signal/10 text-ink" : "border-slate-700 text-slate-300 hover:border-slate-500"}`}
                >
                  {i + 1}. {s}
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-slate-200">{lines[step].note}</p>
          <p className="num mt-2 text-sm text-slate-100" data-testid="fk-explainer-formula">
            {lines[step].text}
          </p>
          {step === 3 && (
            <pre tabIndex={0} className="mt-2 overflow-x-auto rounded bg-slate-900/40 p-2 text-xs text-slate-200">
              {`x = L1 cos q1 + L2 cos(q1 + q2)\ny = L1 sin q1 + L2 sin(q1 + q2)`}
            </pre>
          )}
          <div className="mt-3 space-y-2">
            {(["q1", "q2"] as const).map((name, i) => (
              <div key={name}>
                <label htmlFor={`${ids}-${name}`} className="flex justify-between text-xs text-slate-300">
                  <span>{name === "q1" ? "q1 (upper arm, from the x axis)" : "q2 (forearm, from the upper arm)"}</span>
                  <span className="num text-slate-100">{fd(q[i])}</span>
                </label>
                <input
                  id={`${ids}-${name}`}
                  type="range"
                  min={-180}
                  max={180}
                  value={q[i]}
                  data-testid={`fk-explainer-${name}`}
                  onChange={(ev) => {
                    const v = Number(ev.currentTarget.value);
                    setQ(i === 0 ? [v, q[1]] : [q[0], v]);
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
            <button type="button" className="rounded border border-slate-600 px-3 py-1 text-sm text-slate-100 disabled:opacity-40" disabled={step === STEPS.length - 1} onClick={() => go(step + 1)} data-testid="fk-explainer-next">
              Next step
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
