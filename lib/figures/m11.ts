// Module 11, to a real robot.
import { chart, num, rad, range, scene, type Figure, type Pt } from "./kit.ts";

const AT: Pt = [0.4, 0];
const TIP: Pt = [0.3, 0];
const spin = (p: Pt, q: number): Pt => [Math.cos(q) * p[0] - Math.sin(q) * p[1], Math.sin(q) * p[0] + Math.cos(q) * p[1]];
/** The joint and the tip in the parent's frame: origin then turn (right), or turn then origin. */
export function child(q: number, originFirst: boolean): [Pt, Pt] {
  if (!originFirst) return [spin(AT, q), spin([AT[0] + TIP[0], AT[1] + TIP[1]], q)];
  const t = spin(TIP, q);
  return [AT, [AT[0] + t[0], AT[1] + t[1]]];
}

const jointOrigin: Figure = {
  id: "joint-origin",
  title: "Walk to the joint, then turn",
  task: "Turn the joint and watch the dot at the elbow in both pictures.",
  notice: "In the left picture the elbow stays and only the forearm turns. In the right one the elbow itself swings round the base, which no real joint can do. At 0° the two look the same.",
  knobs: [{ id: "q", label: "Joint", min: -150, max: 150, step: 5, start: 60, unit: "°", digits: 0 }],
  draw: ({ q }) => {
    const side = (first: boolean, title: string) => {
      const [joint, tip] = child(rad(q), first);
      const s = scene(-0.75, 0.75, -0.75, 0.75, title, 240);
      if (!first) s.circle([0, 0], AT[0], "faint", { dash: true });
      s.line([[0, 0], AT], "faint", { w: 6 });
      s.line([joint, tip], first ? "good" : "bad", { w: 6 }).dot([0, 0], "mid", 5).dot(joint, "hi", 6).dot(tip, first ? "good" : "bad", 6, true);
      return { panel: s.panel, tip };
    };
    const right = side(true, "origin · turn");
    const wrong = side(false, "turn · origin");
    const off = Math.hypot(right.tip[0] - wrong.tip[0], right.tip[1] - wrong.tip[1]);
    return { panels: [right.panel, wrong.panel], reading: `Joint at ${num(q, 0)}°. The two hands are ${num(off * 100, 0)} cm apart.` };
  },
};

/** The plan of the ticket: angle, velocity and time of each point. */
const PLAN = [[0, 0, 0], [0.4, 0.6, 1], [1, 0.4, 2], [1.2, 0, 3]];
/** The curve a controller drives at the share s of the speed, with the velocities scaled or left as they were. Times from 0 to 3 / s. */
export function driven(s: number, scaled: boolean, n = 60): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i + 1 < PLAN.length; i++) {
    const [[a, va, ta], [b, vb, tb]] = [PLAN[i], PLAN[i + 1]];
    const T = (tb - ta) / s;
    const k = scaled ? s : 1;
    for (const u of range(0, 1, n)) {
      out.push([ta / s + u * T, (2 * u ** 3 - 3 * u ** 2 + 1) * a + (u ** 3 - 2 * u ** 2 + u) * T * va * k + (3 * u ** 2 - 2 * u ** 3) * b + (u ** 3 - u ** 2) * T * vb * k]);
    }
  }
  return out;
}

const oldVelocities: Figure = {
  id: "old-velocities",
  title: "A slow move with fast velocities in it",
  task: "Start at 100 % and make the move slower.",
  notice: "Blue has its velocities scaled and keeps its shape. Orange still leaves every point at the old speed, so it swings off the path on both sides of a point. The slower the move, the worse it gets.",
  knobs: [{ id: "p", label: "Speed", min: 20, max: 100, step: 5, start: 25, unit: " %", digits: 0 }],
  draw: ({ p }) => {
    const s = p / 100;
    const [good, bad] = [driven(s, true), driven(s, false)];
    const c = chart({ x: [0, 15], y: [-1, 2.5], xl: "seconds", yl: "angle (rad)", xt: [0, 3, 6, 9, 12, 15], yt: [-1, 0, 1, 2] });
    c.line(bad, "b").line(good, "a");
    for (const [q, , t] of PLAN) c.dot([t / s, q], "hi", 4);
    const off = Math.max(...good.map((g, i) => Math.abs(g[1] - bad[i][1])));
    return { panels: [c.panel], reading: `At ${num(p, 0)} % the move takes ${num(3 / s, 1)} s. With the old velocities it is up to ${num(off)} rad off the path.` };
  },
};

export const M11: Figure[] = [jointOrigin, oldVelocities];
