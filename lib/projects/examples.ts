// Programs the playground can start from. Each one is run by scripts/tests/test_projects.py.
export type Example = { id: string; title: string; code: string };

export const EXAMPLES: Example[] = [
  {
    id: "wave",
    title: "Make the arm wave",
    code: `# A two-link arm seen from the side. Press Run, then change the numbers.
import math
from lab import viz

UPPER, FOREARM = 0.5, 0.4  # metres

frames = []
for tick in range(120):
    t = tick / 30  # seconds
    shoulder = math.radians(70)
    elbow = math.radians(30) * math.sin(3 * t)
    frames.append([shoulder, elbow])

viz.arm(frames, (UPPER, FOREARM), title="Hello!")
`,
  },
  {
    id: "circle",
    title: "Draw a circle",
    code: `# Inverse kinematics finds the two joint angles for every point of a circle.
import math
from lab import viz

L1, L2 = 0.5, 0.4  # metres


def angles(x, y):
    c2 = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2)
    q2 = math.acos(c2)
    q1 = math.atan2(y, x) - math.atan2(L2 * math.sin(q2), L1 + L2 * c2)
    return [q1, q2]


frames = []
for k in range(121):
    a = 2 * math.pi * k / 120
    frames.append(angles(0.5 + 0.15 * math.cos(a), 0.2 + 0.15 * math.sin(a)))

viz.arm(frames, (L1, L2), title="A circle, 15 cm in radius")
print("first pose:", [round(math.degrees(q), 1) for q in frames[0]], "degrees")
`,
  },
  {
    id: "spring",
    title: "Tune a spring and a brake",
    code: `# A joint pulled to its goal by a spring (P) and slowed by a brake (D).
from lab import viz

P, D = 40.0, 3.0  # try D = 12, then D = 0.5
goal, q, speed, dt = 1.0, 0.0, 0.0, 0.01

times, angles = [], []
for tick in range(300):
    push = P * (goal - q) - D * speed
    speed += push * dt
    q += speed * dt
    times.append(tick * dt)
    angles.append(q)

viz.chart("angle", times, angles, hline=goal, x_label="s", y_label="rad", title="Does it settle?")
print("highest point:", round(max(angles), 2))
`,
  },
  {
    id: "arm3d",
    title: "Move a 3D arm",
    code: `# A 3D arm made of 4x4 matrices: turn about z, tip about y, then reach along x.
import math
from lab import viz


def turn_z(a, up):
    c, s = math.cos(a), math.sin(a)
    return [[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, up], [0, 0, 0, 1]]


def tip_y(a, along):
    c, s = math.cos(a), math.sin(a)
    # Turn about y, then move along the turned x axis.
    return [[c, 0, s, c * along], [0, 1, 0, 0], [-s, 0, c, -s * along], [0, 0, 0, 1]]


frames = []
for k in range(121):
    a = 2 * math.pi * k / 120
    frames.append([turn_z(a, 0.2), tip_y(-0.8 + 0.3 * math.sin(2 * a), 0.4), tip_y(1.2, 0.3)])

viz.arm3d(frames, title="Three joints in 3D")
`,
  },
  { id: "blank", title: "Empty file", code: "" },
];
