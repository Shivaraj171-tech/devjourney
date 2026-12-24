"""Grabby's two-link arm, seen from above. Read only."""
import math

L1, L2 = 0.5, 0.4  # metres


def forward(q1, q2):
    """Where the hand is, (x, y) in metres."""
    return L1 * math.cos(q1) + L2 * math.cos(q1 + q2), L1 * math.sin(q1) + L2 * math.sin(q1 + q2)


def inverse(x, y):
    """The joint angles (q1, q2) that put the hand at (x, y), elbow to the right."""
    c2 = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2)
    if abs(c2) > 1:
        raise ValueError(f"({x:.2f}, {y:.2f}) is out of reach")
    q2 = math.acos(c2)
    return math.atan2(y, x) - math.atan2(L2 * math.sin(q2), L1 + L2 * c2), q2
