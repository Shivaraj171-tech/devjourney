"""Is a whole move free, and not just its two ends?"""
import math

from plan.touch import hits

MAX_TRAVEL = 0.02  # metres any part of the arm may move between two looks


def between(qa, qb, share):
    """The pose `share` of the way from qa to qb (0 to 1)."""
    return tuple(a + share * (b - a) for a, b in zip(qa, qb))


def move_is_free(qa, qb, posts):
    """True if the arm touches nothing while its joints go straight from qa to qb."""
    travel = 0.9 * abs(qb[0] - qa[0]) + 0.4 * abs(qb[1] - qa[1])
    steps = max(1, math.ceil(travel / MAX_TRAVEL))
    return not any(hits(between(qa, qb, k / steps), posts) for k in range(steps + 1))
