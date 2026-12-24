"""Where to put two fingers: antipodal grasps.

Two fingers can only squeeze along the line that joins them. For the squeeze not to slip, that
line has to lie inside the friction cone at BOTH contacts. So measure how far the line leans
away from the inward normal at each finger. The larger of the two leans decides:

    the pair holds if tan(worst lean) <= mu
"""
import math


def lean(line, n):
    """The angle between a direction and the unit normal n, in radians."""
    size = math.hypot(*line)
    c = sum(a * b for a, b in zip(line, n)) / size
    return math.acos(max(-1.0, min(1.0, c)))


def worst_lean(p1, n1, p2, n2):
    """The larger lean of the squeeze line, seen from finger 1 and from finger 2."""
    line = [b - a for a, b in zip(p1, p2)]
    back = [-x for x in line]
    return max(lean(line, n1), lean(back, n2))


def is_antipodal(p1, n1, p2, n2, mu):
    """True if two fingers at p1 and p2 (inward normals n1, n2) can squeeze without slipping."""
    return worst_lean(p1, n1, p2, n2) <= math.atan(mu)


def best_pair(side1, side2):
    """The pair ((p1, n1), (p2, n2)) from two lists of candidates that leans least."""
    pairs = [(a, b) for a in side1 for b in side2]
    return min(pairs, key=lambda ab: worst_lean(*ab[0], *ab[1]))
