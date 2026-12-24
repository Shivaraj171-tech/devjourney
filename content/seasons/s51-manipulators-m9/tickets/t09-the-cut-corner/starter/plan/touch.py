"""Does the arm touch a post?"""
import math

from plan.arm import HALF_WIDTH, joints


def distance_to_link(p, a, b):
    """The distance from point p to the link that runs from a to b."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)
    t = max(0.0, min(1.0, t))
    return math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy))


def hits(q, posts):
    """True if any link of the arm at joint angles q touches any post (x, y, radius)."""
    shoulder, elbow, hand = joints(q)
    for x, y, radius in posts:
        for a, b in ((shoulder, elbow), (elbow, hand)):
            if distance_to_link((x, y), a, b) < radius + HALF_WIDTH:
                return True
    return False
