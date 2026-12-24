// Module 9, moving around obstacles. The cell is the one in the tickets (plan/arm.py).
import { L1, L2, num, rad, range, scene, twoLink, type Figure, type Panel, type Pt, type Shape } from "./kit.ts";

type Post = [number, number, number];
const HALF = 0.04;
export const POSTS: Post[] = [[0.3, 0.65, 0.04], [-0.62, 0.35, 0.04]];
const REACH = L1 + L2;

export function toLink(p: Pt, a: Pt, b: Pt): number {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
/** Does the arm at these joint angles (radians) touch a post? */
export function hits(q1: number, q2: number, posts = POSTS): boolean {
  const [s, e, h] = twoLink(q1, q2);
  return posts.some(([x, y, r]) => Math.min(toLink([x, y], s, e), toLink([x, y], e, h)) < r + HALF);
}

// ---------- the map of poses: 6 degree squares, shoulder 0..180, elbow -114..114 ----------
const [ROWS, COLS, STEP, LOW] = [39, 31, 6, -114];
/** Built once, when a figure first needs it. */
let cached: boolean[][] | null = null;
export const poseMap = () => (cached ??= range(0, ROWS - 1, ROWS - 1).map((r) => range(0, COLS - 1, COLS - 1).map((c) => hits(rad(c * STEP), rad(LOW + r * STEP)))));

const S = 6.4; // panel pixels per square
const PAD = 40;
const spot = (row: number, col: number): Pt => [PAD + (col + 0.5) * S, 6 + (ROWS - row - 0.5) * S];

function mapPanel(title: string): Panel & { shapes: Shape[] } {
  const shapes: Shape[] = [];
  const [w, h] = [COLS * S, ROWS * S];
  shapes.push({ k: "path", pts: [[PAD, 6], [PAD + w, 6], [PAD + w, 6 + h], [PAD, 6 + h]], tone: "mid", w: 1, closed: true });
  // One bar per run of blocked squares in a row: far fewer shapes than one per square.
  poseMap().forEach((line, r) => {
    let from = -1;
    for (let c = 0; c <= COLS; c++) {
      if (line[c] && from < 0) from = c;
      if (!line[c] && from >= 0) {
        const y = spot(r, 0)[1];
        shapes.push({ k: "path", pts: [[PAD + from * S, y], [PAD + c * S, y]], tone: "mid", w: S });
        from = -1;
      }
    }
  });
  shapes.push({ k: "text", at: [PAD + w / 2, h + 20], text: "shoulder, 0° to 180°", tone: "mid", anchor: "middle" });
  shapes.push({ k: "text", at: [PAD - 4, 12], text: "+114°", tone: "mid", anchor: "end" });
  shapes.push({ k: "text", at: [PAD - 4, h + 2], text: "−114°", tone: "mid", anchor: "end" });
  return { w: w + PAD + 8, h: h + 28, title, shapes };
}

const cell = (title?: string) => {
  const s = scene(-1, 1, -0.45, 1.05, title);
  s.line([[-1, 0], [1, 0]], "faint", { w: 1 });
  for (const [x, y, r] of POSTS) s.circle([x, y], r, "bad", { fill: true, w: 2, closed: true });
  return s;
};

const poseMapFigure: Figure = {
  id: "pose-map",
  title: "The arm in its cell, and the same arm as one dot",
  task: "Bring the arm from the right of the first post to the space between the posts, without a hit. The elbow has to fold.",
  notice: "Straight across is blocked by a band. The free way goes over or under its end, where the elbow is folded so far that the arm fits past the post.",
  knobs: [
    { id: "q1", label: "Shoulder", min: 0, max: 180, step: 1, start: 20, unit: "°", digits: 0 },
    { id: "q2", label: "Elbow", min: -114, max: 114, step: 1, start: 0, unit: "°", digits: 0 },
  ],
  draw: ({ q1, q2 }) => {
    const hit = hits(rad(q1), rad(q2));
    const s = cell("In the cell");
    s.arm(twoLink(rad(q1), rad(q2)), hit ? "bad" : "hi");
    const m = mapPanel("On the map of poses");
    m.shapes.push({ k: "dot", at: spot((q2 - LOW) / STEP, q1 / STEP), r: 5, tone: hit ? "bad" : "good" });
    return { panels: [s.panel, m], reading: `Shoulder ${num(q1, 0)}°, elbow ${num(q2, 0)}°: ${hit ? "the arm touches a post" : "free"}` };
  },
};

// ---------- the potential field ----------
export function roll(from: Pt, goal: Pt, post: Pt, steps = 400): { path: Pt[]; arrived: boolean } {
  const [reach, strength, step] = [0.18, 0.0015, 0.01];
  let hand = from;
  const path = [hand];
  for (let i = 0; i < steps; i++) {
    let [fx, fy] = [goal[0] - hand[0], goal[1] - hand[1]];
    if (Math.hypot(fx, fy) < step) return { path, arrived: true };
    const away: Pt = [hand[0] - post[0], hand[1] - post[1]];
    const d = Math.hypot(...away);
    if (d < reach) {
      const size = (strength * (1 / d - 1 / reach)) / d ** 3;
      fx += size * away[0];
      fy += size * away[1];
    }
    const size = Math.hypot(fx, fy);
    if (size < 1e-9) break;
    hand = [hand[0] + (step * fx) / size, hand[1] + (step * fy) / size];
    path.push(hand);
  }
  return { path, arrived: false };
}

const fieldStuck: Figure = {
  id: "field-stuck",
  title: "Pulled by the goal, pushed by the post",
  task: "Move the post up and down. Then put it at 0 cm, exactly on the line to the goal.",
  notice: "A little off the line, the hand slides round the post. Exactly on the line the two arrows cancel and it stays, although there is plenty of room on both sides.",
  knobs: [{ id: "y", label: "Post above the line", min: -10, max: 10, step: 1, start: 4, unit: " cm", digits: 0 }],
  draw: ({ y }) => {
    const goal: Pt = [0.7, 0];
    const post: Pt = [0.4, y / 100];
    const { path, arrived } = roll([0.05, 0], goal, post);
    const s = scene(-0.05, 0.85, -0.25, 0.25);
    s.circle(post, 0.18, "faint", { dash: true }).circle(post, 0.04, "bad", { fill: true, closed: true, w: 2 });
    s.line(path, "a", { w: 3 }).dot([0.05, 0], "a", 4).dot(goal, "good", 7, true).text([0.7, -0.06], "goal", "good");
    const end = path[path.length - 1];
    s.dot(end, "hi", 5);
    return { panels: [s.panel], reading: arrived ? "The hand arrives at the goal." : `Stuck ${num((goal[0] - end[0]) * 100, 0)} cm before the goal, in a local minimum.` };
  },
};

// ---------- searching the map ----------
type Cell = [number, number];
const START: Cell = [19, 3];
const GOAL: Cell = [19, 27];
/** The squares in the order the search takes them, and its way. `past`: count the steps walked (A*) or not (greedy). */
export function search(past: boolean): { order: Cell[]; way: Cell[] } {
  const grid = poseMap();
  const id = (c: Cell) => c[0] * COLS + c[1];
  const guess = (c: Cell) => Math.abs(c[0] - GOAL[0]) + Math.abs(c[1] - GOAL[1]);
  const open: { f: number; c: Cell }[] = [{ f: 0, c: START }];
  const walked = new Map([[id(START), 0]]);
  const from = new Map<number, Cell>();
  const done = new Set<number>();
  const order: Cell[] = [];
  while (open.length) {
    // Smallest f first; ties by row, then column, like the ticket's heap of (f, (row, col)).
    let best = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[best].f || (open[i].f === open[best].f && id(open[i].c) < id(open[best].c))) best = i;
    const { c } = open.splice(best, 1)[0];
    if (done.has(id(c))) continue;
    done.add(id(c));
    order.push(c);
    if (id(c) === id(GOAL)) break;
    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const n: Cell = [c[0] + dr, c[1] + dc];
      if (n[0] < 0 || n[0] >= ROWS || n[1] < 0 || n[1] >= COLS || grid[n[0]][n[1]]) continue;
      const steps = walked.get(id(c))! + 1;
      if (steps < (walked.get(id(n)) ?? Infinity)) {
        walked.set(id(n), steps);
        from.set(id(n), c);
        open.push({ f: (past ? steps : 0) + guess(n), c: n });
      }
    }
  }
  const way = [GOAL];
  while (id(way[0]) !== id(START)) way.unshift(from.get(id(way[0]))!);
  return { order, way };
}
const searches: Partial<Record<"a" | "g", ReturnType<typeof search>>> = {};

const aStarGrows: Figure = {
  id: "a-star-grows",
  title: "Two searches cross the same map",
  task: "Press Play. The green ring is the goal.",
  notice: "The greedy search looks at fewer squares and comes back with a way nearly twice as long. A* also counts the steps behind it, and finds the shortest one.",
  knobs: [{ id: "n", label: "Squares looked at", min: 0, max: 710, step: 10, start: 0, digits: 0 }],
  play: { knob: "n", seconds: 9 },
  draw: ({ n }) => {
    const side = (past: boolean, title: string) => {
      const { order, way } = (searches[past ? "a" : "g"] ??= search(past));
      const m = mapPanel(title);
      // Seen squares as bars too, row by row.
      const seen = new Set(order.slice(0, n).map((c) => c[0] * COLS + c[1]));
      for (let r = 0; r < ROWS; r++)
        for (let c = 0, from = -1; c <= COLS; c++) {
          const on = c < COLS && seen.has(r * COLS + c);
          if (on && from < 0) from = c;
          if (!on && from >= 0) {
            const y = spot(r, 0)[1];
            m.shapes.push({ k: "path", pts: [[PAD + from * S, y], [PAD + c * S, y]], tone: "faint", w: S - 1 });
            from = -1;
          }
        }
      const there = n >= order.length;
      if (there) m.shapes.push({ k: "path", pts: way.map((c) => spot(...c)), tone: "a", w: 3 });
      m.shapes.push({ k: "dot", at: spot(...START), r: 5, tone: "a" }, { k: "dot", at: spot(...GOAL), r: 5, tone: "good", ring: true });
      return { m, says: there ? `${way.length - 1} steps` : "still looking" };
    };
    const greedy = side(false, "Greedy: only the guess");
    const star = side(true, "A*: steps walked + guess");
    return { panels: [greedy.m, star.m], reading: `Greedy: ${greedy.says}. A*: ${star.says}.` };
  },
};

// ---------- the random tree ----------
/** A small random generator with a seed, so the picture is the same for everyone. */
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const TREE_START: Pt = [rad(18), 0];
const TREE_GOAL: Pt = [rad(162), 0];
const BRANCH = 0.25;
const free = (a: Pt, b: Pt) => {
  const n = Math.max(1, Math.ceil((REACH * Math.abs(b[0] - a[0]) + L2 * Math.abs(b[1] - a[1])) / 0.02));
  return range(0, 1, n).every((t) => !hits(a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])));
};
/** Nodes with their parent, and how many darts had been thrown when each was added. */
export function growTree(darts: number, seed = 3): { nodes: { q: Pt; parent: number; dart: number }[]; goal: number } {
  const rnd = seeded(seed);
  const nodes = [{ q: TREE_START, parent: -1, dart: 0 }];
  for (let i = 1; i <= darts; i++) {
    const aim = rnd() < 0.1;
    const dart: Pt = aim ? TREE_GOAL : [rnd() * Math.PI, -rad(114) + rnd() * rad(228)];
    let near = 0;
    const far = (k: number) => Math.hypot(nodes[k].q[0] - dart[0], nodes[k].q[1] - dart[1]);
    for (let k = 1; k < nodes.length; k++) if (far(k) < far(near)) near = k;
    const d = far(near);
    if (d === 0) continue;
    const t = Math.min(1, BRANCH / d);
    const from = nodes[near].q;
    const q: Pt = [from[0] + t * (dart[0] - from[0]), from[1] + t * (dart[1] - from[1])];
    if (!free(from, q)) continue;
    nodes.push({ q, parent: near, dart: i });
    if (Math.hypot(q[0] - TREE_GOAL[0], q[1] - TREE_GOAL[1]) < 1e-9) return { nodes, goal: nodes.length - 1 };
  }
  return { nodes, goal: -1 };
}
let grown: ReturnType<typeof growTree> | null = null;

const treeGrows: Figure = {
  id: "tree-grows",
  title: "A tree that feels its way",
  task: "Press Play and throw darts, one after the other.",
  notice: "The tree spreads into the empty regions, finds the ends of the bands and slips past them. The way it finds is free, and full of kinks.",
  knobs: [{ id: "n", label: "Darts thrown", min: 0, max: 640, step: 5, start: 60, digits: 0 }],
  play: { knob: "n", seconds: 9 },
  draw: ({ n }) => {
    const tree = (grown ??= growTree(640));
    const at = (q: Pt) => spot(((q[1] * 180) / Math.PI - LOW) / STEP, (q[0] * 180) / Math.PI / STEP);
    const m = mapPanel("On the map of poses");
    const now = tree.nodes.filter((k) => k.dart <= n);
    for (const k of now) if (k.parent >= 0) m.shapes.push({ k: "path", pts: [at(tree.nodes[k.parent].q), at(k.q)], tone: "a", w: 1.3 });
    const there = tree.goal >= 0 && tree.nodes[tree.goal].dart <= n;
    const s = cell("In the cell");
    if (there) {
      const way: Pt[] = [];
      for (let k = tree.goal; k >= 0; k = tree.nodes[k].parent) way.push(tree.nodes[k].q);
      m.shapes.push({ k: "path", pts: way.map(at), tone: "b", w: 3 });
      s.line(way.map((q) => twoLink(...q)[2]), "b", { w: 2 });
      way.filter((_, i) => i % 4 === 0).forEach((q) => s.arm(twoLink(...q), "faint", true));
    }
    s.arm(twoLink(...TREE_START), "hi", true).arm(twoLink(...TREE_GOAL), "good", true);
    m.shapes.push({ k: "dot", at: at(TREE_START), r: 5, tone: "a" }, { k: "dot", at: at(TREE_GOAL), r: 5, tone: "good", ring: true });
    return { panels: [m, s.panel], reading: `${n} darts, ${now.length} poses in the tree. ${there ? "It has reached the goal." : "Not there yet."}` };
  },
};

export const M9: Figure[] = [poseMapFigure, fieldStuck, aStarGrows, treeGrows];
