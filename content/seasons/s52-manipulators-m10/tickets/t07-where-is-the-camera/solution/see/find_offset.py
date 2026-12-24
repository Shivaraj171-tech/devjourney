"""Find where the camera sits on the hand, by looking at one fixed mark."""
import math

from see.handeye import turn


def solve(M, b):
    """The (x, y) with M · (x, y) = b, for a 2x2 matrix M."""
    det = M[0][0] * M[1][1] - M[0][1] * M[1][0]
    return (b[0] * M[1][1] - M[0][1] * b[1]) / det, (M[0][0] * b[1] - M[1][0] * b[0]) / det


def find_offset(looks):
    """The camera's (x, y) in the hand's frame.

    looks: a list of (hand, wrist, p). hand: (x, y) in the base frame, wrist: radians,
    p: where the camera reports the mark. Each wrist angle differs from the first one.
    """
    h1, w1, p1 = looks[0]
    a1 = turn(p1, w1)
    found = []
    for h2, w2, p2 in looks[1:]:
        a2 = turn(p2, w2)
        c, s = math.cos(w1) - math.cos(w2), math.sin(w1) - math.sin(w2)
        right = (h2[0] + a2[0] - h1[0] - a1[0], h2[1] + a2[1] - h1[1] - a1[1])
        found.append(solve([[c, -s], [s, c]], right))
    return sum(x for x, _ in found) / len(found), sum(y for _, y in found) / len(found)
