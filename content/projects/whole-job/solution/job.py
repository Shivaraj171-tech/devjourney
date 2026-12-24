"""A whole pick and place for a two-link arm, seen from above."""
import math

import world

L1, L2 = 0.5, 0.4


def angles(x, y):
    c2 = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2)
    if abs(c2) > 1:
        return None
    q2 = math.acos(c2)
    return math.atan2(y, x) - math.atan2(L2 * math.sin(q2), L1 + L2 * c2), q2


def line(a, b, seconds):
    ticks = max(2, round(seconds / world.DT))
    path = []
    for k in range(ticks + 1):
        s = k / ticks
        done = 3 * s**2 - 2 * s**3
        path.append(angles(a[0] + done * (b[0] - a[0]), a[1] + done * (b[1] - a[1])))
    return path


def fastest(path):
    return max(abs(v - u) for p, q in zip(path, path[1:]) for u, v in zip(p, q)) / world.DT


def glide(a, b):
    seconds = 0.5 + 2 * math.dist(a, b)
    path = line(a, b, seconds)
    while fastest(path) > 0.95 * world.MAX_SPEED:
        seconds *= 1.2
        path = line(a, b, seconds)
    return path


def plan(home, box, mark):
    wait = round(world.GRIP_TIME / world.DT) + 5
    out = [(q1, q2, False) for q1, q2 in glide(home, box)]
    out += [(*angles(*box), True)] * wait
    out += [(q1, q2, True) for q1, q2 in glide(box, mark)]
    out += [(*angles(*mark), False)] * wait
    out += [(q1, q2, False) for q1, q2 in glide(mark, home)]
    return out
