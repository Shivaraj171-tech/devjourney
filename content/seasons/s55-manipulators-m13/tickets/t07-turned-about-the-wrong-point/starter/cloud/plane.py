"""Find the table: the plane most points lie on."""
import math
import random


def through(p, q, r):
    """The plane through three points as (n, d) with n · point = d and n of length 1, or None if they lie in line."""
    a, b = [q[i] - p[i] for i in range(3)], [r[i] - p[i] for i in range(3)]
    n = (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
    length = math.hypot(*n)
    if length < 1e-9:
        return None
    n = tuple(c / length for c in n)
    return n, sum(c * k for c, k in zip(n, p))


def off(plane, point):
    """How far a point is from the plane."""
    n, d = plane
    return abs(sum(c * k for c, k in zip(n, point)) - d)


def score(plane, points, close):
    """How well a plane fits. More is better."""
    return sum(off(plane, p) <= close for p in points)


def find_table(points, tries=80, close=0.005, seed=1):
    """Lay planes through three random points each, and return the best one."""
    rng = random.Random(seed)
    planes = [through(*rng.sample(points, 3)) for _ in range(tries)]
    return max((plane for plane in planes if plane), key=lambda plane: score(plane, points, close))
