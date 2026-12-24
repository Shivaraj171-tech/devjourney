// Module 10, cameras. The camera is the one in the tickets (see/camera.py).
import { chart, num, rad, range, scene, type Figure, type Panel, type Pt, type Shape } from "./kit.ts";

const [F, CX, CY] = [600, 320, 240];
const CAMERA_UP = 1.2;
const OFFSET = 0.08;

/** Where a point x to the right and z straight ahead lands, in pixels from the left. */
export const pixel = (x: number, z: number) => CX + (F * x) / z;

/** The camera's picture, 640 x 480, drawn at a fraction of its size. */
function picture(title: string): Panel & { shapes: Shape[] } {
  const [w, h] = [300, 225];
  const shapes: Shape[] = [
    { k: "path", pts: [[1, 1], [w - 1, 1], [w - 1, h - 1], [1, h - 1]], tone: "mid", w: 1.5, closed: true },
    { k: "path", pts: [[w / 2 - 8, h / 2], [w / 2 + 8, h / 2]], tone: "mid", w: 1 },
    { k: "path", pts: [[w / 2, h / 2 - 8], [w / 2, h / 2 + 8]], tone: "mid", w: 1 },
  ];
  return { w, h, title, shapes };
}
const inPicture = (u: number, v: number): Pt => [(u * 300) / 640, (v * 300) / 640];

const BOX = 0.2;
const pinhole: Figure = {
  id: "pinhole",
  title: "A box, and its shadow in the picture",
  task: "Pull the box from 1 m to 2 m away and look at its size in the picture.",
  notice: "Twice as far, half as wide. It also slides towards the middle, although it never moved sideways.",
  knobs: [
    { id: "z", label: "Distance", min: 0.6, max: 3, step: 0.1, start: 1, unit: " m", digits: 1 },
    { id: "x", label: "Sideways", min: -20, max: 20, step: 1, start: 15, unit: " cm", digits: 0 },
  ],
  draw: ({ z, x }) => {
    const m = x / 100;
    // Seen from above: the lens on the left, z to the right. The picture's right is down here.
    const s = scene(-0.15, 3.2, -1.1, 1.1, "From above");
    const edges = [m - BOX / 2, m + BOX / 2];
    s.line([[0, 0], [3.2, 0]], "faint", { w: 1, dash: true });
    for (const e of edges) s.line([[0, 0], [z, -e]], "a", { w: 1.5 });
    s.line([[z, -edges[0]], [z, -edges[1]]], "hi", { w: 6 }).dot([0, 0], "mid", 5).text([0.02, 0.16], "lens", "mid");
    const p = picture("The picture");
    const half = ((BOX / 2) * F) / z;
    const u = pixel(m, z);
    const [a, b] = [inPicture(Math.max(2, u - half), CY - half), inPicture(Math.min(638, u + half), CY + half)];
    p.shapes.push({ k: "path", pts: [a, [b[0], a[1]], b, [a[0], b[1]]], tone: "hi", w: 2, closed: true, fill: true });
    return { panels: [s.panel, p], reading: `Middle of the box: u = 320 + 600 · ${num(m)} / ${num(z, 1)} = ${num(u, 0)}. Width: ${num(2 * half, 0)} pixels.` };
  },
};

/** Where a box top at x seems to be when the code takes it to lie on the table. */
export const seemsAt = (x: number, height: number) => (x * CAMERA_UP) / (CAMERA_UP - height);

const parallax: Figure = {
  id: "parallax",
  title: "The line of sight goes on to the table",
  task: "Make the box taller. Then slide it under the camera.",
  notice: "The camera sees the top. Follow the line of sight down to the table and you end up behind the box. Right below the camera the line is straight down, and nothing goes wrong.",
  knobs: [
    { id: "h", label: "Height of the box", min: 0, max: 40, step: 1, start: 20, unit: " cm", digits: 0 },
    { id: "x", label: "Away from the middle", min: 0, max: 45, step: 1, start: 40, unit: " cm", digits: 0 },
  ],
  draw: ({ h, x }) => {
    const [top, at] = [h / 100, x / 100];
    const wrong = seemsAt(at, top);
    const s = scene(-0.35, 0.85, -0.12, 1.3, "From the side");
    s.line([[-0.35, 0], [0.85, 0]], "mid", { w: 2 });
    s.line([[0, CAMERA_UP], [0, 0]], "faint", { w: 1, dash: true });
    if (top > 0) s.line([[at - 0.05, 0], [at + 0.05, 0], [at + 0.05, top], [at - 0.05, top]], "hi", { w: 2, closed: true, fill: true });
    s.line([[0, CAMERA_UP], [at, top]], "a", { w: 2 }).line([[at, top], [wrong, 0]], "bad", { w: 2, dash: true });
    s.dot([0, CAMERA_UP], "mid", 6).text([0.06, CAMERA_UP + 0.03], "camera, 1.2 m up", "mid", "start");
    s.dot([at, top], "good", 5).dot([wrong, 0], "bad", 5).text([0.25, -0.08], "red: where the gripper would go", "bad");
    return { panels: [s.panel], reading: `The box is at ${num(x, 0)} cm. With z = 1.20 m the code says ${num(wrong * 100, 1)} cm, so it misses by ${num((wrong - at) * 100, 1)} cm. With z = ${num(CAMERA_UP - top)} m it is right.` };
  },
};

/** The answer when the offset is added after the turn: it runs round a circle as the wrist turns. */
export function lateOffset(box: Pt, w: number): Pt {
  return [box[0] + OFFSET * (1 - Math.cos(w)), box[1] - OFFSET * Math.sin(w)];
}

const eyeInHand: Figure = {
  id: "eye-in-hand",
  title: "The camera turns with the hand",
  task: "Turn the wrist, or press Play. The box stands still.",
  notice: "The green answer turns the offset with the hand and stays on the box. The red one adds it along the base's axes. It is right at 0° only, and runs round a circle.",
  knobs: [{ id: "w", label: "Wrist", min: 0, max: 360, step: 5, start: 90, unit: "°", digits: 0 }],
  play: { knob: "w", seconds: 7 },
  draw: ({ w }) => {
    const a = rad(w);
    const [hand, box]: Pt[] = [[0, 0], [0.16, 0.1]];
    const out = (x: number, y: number): Pt => [hand[0] + x * Math.cos(a) - y * Math.sin(a), hand[1] + x * Math.sin(a) + y * Math.cos(a)];
    const s = scene(-0.16, 0.36, -0.16, 0.24, "Seen from above");
    s.line([[box[0] - 0.025, box[1] - 0.025], [box[0] + 0.025, box[1] - 0.025], [box[0] + 0.025, box[1] + 0.025], [box[0] - 0.025, box[1] + 0.025]], "mid", { closed: true, w: 2 });
    s.line(range(0, 2 * Math.PI, 60).map((t) => lateOffset(box, t)), "faint", { w: 1.2, dash: true });
    s.line([out(-0.03, 0.035), out(0.02, 0.035), out(0.02, -0.035), out(-0.03, -0.035)], "hi", { closed: true, w: 3 });
    s.line([out(0.02, 0), out(OFFSET - 0.02, 0)], "hi", { w: 4 }).circle(out(OFFSET, 0), 0.02, "a", { w: 3 });
    s.line([out(OFFSET, 0), box], "a", { w: 1.2, dash: true });
    const late = lateOffset(box, a);
    s.dot(late, "bad", 6).dot(box, "good", 5);
    s.text(out(-0.055, 0), "hand", "mid").text(out(OFFSET + 0.045, 0), "camera", "a");
    const off = Math.hypot(late[0] - box[0], late[1] - box[1]);
    return { panels: [s.panel], reading: `Wrist at ${num(w, 0)}°. Offset turned with the hand: 0.0 cm off. Offset added after the turn: ${num(off * 100, 1)} cm off.` };
  },
};

/** The gap in the picture over time: steered by a picture that is `late` seconds old. */
export function servoRun(k: number, late: number, seconds = 4, dt = 0.01): number[] {
  const gaps = [200];
  const back = Math.round(late / dt);
  for (let i = 0; i < seconds / dt; i++) gaps.push(gaps[i] - k * dt * gaps[Math.max(0, i - back)]);
  return gaps;
}

const servo: Figure = {
  id: "servo",
  title: "Steering by a picture that is a little old",
  task: "Raise the gain until the arm swings past the box. Then make the pictures fresher.",
  notice: "A higher gain is faster, up to a point. With old pictures the arm keeps correcting a gap that is already gone. The older the picture, the lower the gain has to be.",
  knobs: [
    { id: "k", label: "Gain k", min: 0.5, max: 10, step: 0.5, start: 1.5, unit: " per s", digits: 1 },
    { id: "late", label: "Age of the picture", min: 0, max: 0.4, step: 0.05, start: 0.2, unit: " s", digits: 2 },
  ],
  draw: ({ k, late }) => {
    const gaps = servoRun(k, late);
    const c = chart({ x: [0, 4], y: [-250, 250], xl: "seconds", yl: "gap (pixels)", xt: [0, 1, 2, 3, 4], yt: [-200, 0, 200] });
    c.line(gaps.map((g, i): Pt => [i * 0.01, g]), "a");
    const past = Math.max(0, -Math.min(...gaps));
    const end = Math.max(...gaps.slice(-100).map(Math.abs));
    const verdict = end > 200 ? "It swings wider and wider." : past > 20 ? `It swings past the box by up to ${num(past, 0)} pixels.` : end > 10 ? "It gets there, slowly." : "It goes to the box and stays there.";
    return { panels: [c.panel], reading: `k = ${num(k, 1)} per second, pictures ${num(late)} s old. ${verdict}` };
  },
};

export const M10: Figure[] = [pinhole, parallax, eyeInHand, servo];
