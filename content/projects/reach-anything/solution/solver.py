"""Numerical inverse kinematics for a planar three-link arm."""
import math

LINKS = [0.4, 0.3, 0.2]  # metres
DAMPING = 0.1


def joints(q):
    """Where each joint sits, then the hand."""
    x = y = angle = 0.0
    points = [(x, y)]
    for turn, length in zip(q, LINKS):
        angle += turn
        x += length * math.cos(angle)
        y += length * math.sin(angle)
        points.append((x, y))
    return points


def hand(q):
    return joints(q)[-1]


def jacobian(q):
    points = joints(q)
    x, y = points[-1]
    return [[-(y - py) for _, py in points[:-1]], [x - px for px, _ in points[:-1]]]


def step(q, target):
    x, y = hand(q)
    ex, ey = target[0] - x, target[1] - y
    Jx, Jy = jacobian(q)
    a = sum(v * v for v in Jx) + DAMPING**2
    b = sum(v * w for v, w in zip(Jx, Jy))
    d = sum(v * v for v in Jy) + DAMPING**2
    det = a * d - b * b
    wx, wy = (d * ex - b * ey) / det, (a * ey - b * ex) / det
    return [angle + jx * wx + jy * wy for angle, jx, jy in zip(q, Jx, Jy)]


def reach(target, q):
    for _ in range(200):
        if math.dist(hand(q), target) < 0.001:
            return q, True
        q = step(q, target)
    return q, math.dist(hand(q), target) < 0.001
