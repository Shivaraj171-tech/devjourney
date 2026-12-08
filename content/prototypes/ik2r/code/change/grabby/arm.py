"""Grabby's two-link arm: which joint angles put the gripper on a given point?"""

import math

L1 = 0.5  # upper arm, metres
L2 = 0.4  # forearm, metres


def forward(q1, q2):
    """Where the gripper tip is. q1 from the x axis, q2 from the upper arm (radians)."""
    return (L1 * math.cos(q1) + L2 * math.cos(q1 + q2), L1 * math.sin(q1) + L2 * math.sin(q1 + q2))


def inverse(x, y, elbow=-1):
    """Joint angles (q1, q2), in radians, that put the gripper at (x, y).

    elbow: +1 bends the elbow one way (q2 positive), -1 the other way (q2 negative).
    Raises ValueError if Grabby cannot reach (x, y).
    """
    # Law of cosines on the triangle base, elbow, hand.
    c2 = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2)
    if c2 > 1 + 1e-9 or c2 < -1 - 1e-9:
        raise ValueError(f"({x}, {y}) is out of Grabby's reach")
    q2 = elbow * math.acos(max(-1.0, min(1.0, c2)))
    # Direction to the hand, minus the angle the forearm adds at the base.
    q1 = math.atan2(y, x) - math.atan2(L2 * math.sin(q2), L1 + L2 * math.cos(q2))
    return (q1, q2)
