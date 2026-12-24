"use client";
// A live figure inside a lesson: move the sliders (or press Play) and the picture and its numbers
// follow. What it shows is a pure function in lib/figures/; this file draws and animates it.
// Motion only ever starts from the Play button. The numbers under the picture say the same thing
// in words, for screen readers and for anyone who can't tell the colours apart.
import { useEffect, useId, useRef, useState } from "react";
import Icon from "@/components/icons/Icon";
import { FIGURES } from "@/lib/figures";
import { num, type Figure, type Knob, type Panel, type Pt, type Shape, type Tone } from "@/lib/figures/kit";

const COLOUR: Record<Tone, string> = {
  a: "var(--iso-col1)",
  b: "var(--iso-col2)",
  c: "var(--iso-q)",
  hi: "var(--iso-hi)",
  mid: "var(--iso-mid)",
  faint: "var(--iso-faint)",
  good: "var(--dj-pass)",
  bad: "var(--dj-fail)",
};
const d = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("");

function Draw({ s }: { s: Shape }) {
  const c = COLOUR[s.tone];
  if (s.k === "path")
    return <path d={d(s.pts) + (s.closed ? "Z" : "")} style={{ stroke: s.w ? c : "none", fill: s.fill ? c : "none" }} fillOpacity={s.fill ? 0.16 : undefined} strokeWidth={s.w} strokeDasharray={s.dash ? "4 4" : undefined} strokeLinecap="round" strokeLinejoin="round" />;
  if (s.k === "dot") return <circle cx={s.at[0]} cy={s.at[1]} r={s.r} style={s.ring ? { stroke: c, fill: "none" } : { fill: c }} strokeWidth={s.ring ? 2.5 : 0} />;
  if (s.k === "text")
    return (
      <text x={s.at[0]} y={s.at[1]} textAnchor={s.anchor} dominantBaseline="middle" fontSize={11.5} style={{ fill: s.tone === "mid" || s.tone === "faint" ? "var(--color-slate-300)" : c }}>
        {s.text}
      </text>
    );
  const [dx, dy] = [s.to[0] - s.from[0], s.to[1] - s.from[1]];
  const len = Math.hypot(dx, dy);
  if (len < 2) return null;
  const a = Math.atan2(dy, dx);
  const h = Math.min(10, len * 0.5);
  const wing = (k: number): Pt => [s.to[0] - h * Math.cos(a + k * 0.5), s.to[1] - h * Math.sin(a + k * 0.5)];
  return <path d={d([s.from, s.to]) + d([wing(1), s.to, wing(-1)])} fill="none" style={{ stroke: c }} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" />;
}

function Picture({ panel }: { panel: Panel }) {
  return (
    <div className="min-w-0 flex-[1_1_230px]" style={{ maxWidth: panel.w * 1.25 }}>
      {panel.title && <p className="mb-1 text-center text-xs text-slate-300">{panel.title}</p>}
      <svg viewBox={`0 0 ${panel.w} ${panel.h.toFixed(1)}`} className="block h-auto w-full overflow-hidden" aria-hidden>
        {panel.shapes.map((s, i) => (
          <Draw key={i} s={s} />
        ))}
      </svg>
    </div>
  );
}

const show = (k: Knob, v: number) => `${num(v, k.digits ?? 2)}${k.unit ?? ""}`;

function Live({ fig }: { fig: Figure }) {
  const ids = useId();
  const [v, setV] = useState<Record<string, number>>(() => Object.fromEntries(fig.knobs.map((k) => [k.id, k.start])));
  const [playing, setPlaying] = useState(false);
  const swept = fig.knobs.find((k) => k.id === fig.play?.knob);
  const from = useRef(0);

  useEffect(() => {
    if (!playing || !swept || !fig.play) return;
    const { min, max, step } = swept;
    const speed = (max - min) / fig.play.seconds;
    let raf = 0;
    let t0: number | null = null;
    const tick = (t: number) => {
      t0 ??= t;
      const x = Math.min(max, from.current + ((t - t0) / 1000) * speed);
      const shown = x >= max ? max : min + Math.floor((x - min) / step + 1e-9) * step;
      setV((old) => (old[swept.id] === shown ? old : { ...old, [swept.id]: shown }));
      if (x >= max) setPlaying(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, swept, fig.play]);

  const toggle = () => {
    if (!swept) return;
    if (!playing) from.current = v[swept.id] >= swept.max ? swept.min : v[swept.id];
    setPlaying(!playing);
  };

  const frame = fig.draw(v);
  return (
    <figure className="iso rounded-lg border border-rule bg-panel p-3" aria-labelledby={`${ids}-title`} data-testid={`figure-${fig.id}`} data-playing={playing || undefined}>
      <figcaption>
        <p id={`${ids}-title`} className="text-sm font-semibold text-ink">
          {fig.title}
        </p>
        <p className="mt-0.5 text-sm text-slate-200">
          <strong className="font-semibold">Try this.</strong> {fig.task}
        </p>
      </figcaption>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
        {frame.panels.map((p, i) => (
          <Picture key={i} panel={p} />
        ))}
      </div>
      <p className="num mt-2 min-h-10 text-sm text-slate-100" data-testid="figure-reading">
        {frame.reading}
      </p>
      <div className="mt-2 grid gap-x-5 gap-y-1 print:hidden grid-cols-[repeat(auto-fit,minmax(min(100%,210px),1fr))]">
        {fig.knobs.map((k) => (
          <div key={k.id}>
            <label htmlFor={`${ids}-${k.id}`} className="flex justify-between gap-3 text-sm text-slate-300">
              <span>{k.label}</span>
              <span className="num text-slate-100">{show(k, v[k.id])}</span>
            </label>
            <input
              id={`${ids}-${k.id}`}
              data-testid={`figure-${fig.id}-${k.id}`}
              type="range"
              min={k.min}
              max={k.max}
              step={k.step}
              value={v[k.id]}
              aria-valuetext={show(k, v[k.id])}
              onChange={(e) => {
                const x = Number(e.currentTarget.value);
                setPlaying(false);
                setV((old) => ({ ...old, [k.id]: x }));
              }}
              className="h-8 w-full accent-[var(--dj-signal)]"
            />
          </div>
        ))}
        {fig.play && (
          <button type="button" onClick={toggle} data-testid="figure-play" className="inline-flex min-h-9 items-center gap-1.5 self-end justify-self-start rounded-md border border-rule px-3 text-sm font-semibold text-ink hover:bg-slate-800">
            <Icon name={playing ? "pause" : "play"} className="h-4 w-4" />
            {playing ? "Pause" : "Play"}
          </button>
        )}
      </div>
      <p className="mt-2 border-l-2 border-rule pl-3 text-sm text-slate-300">{fig.notice}</p>
    </figure>
  );
}

export default function LessonFigure({ id }: { id: string }) {
  const fig = FIGURES.get(id);
  return fig ? <Live fig={fig} /> : null;
}
