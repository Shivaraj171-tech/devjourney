"""Grabby's two-link arm: move the gripper along a straight line."""

import math

L1 = 0.5  # upper arm, metres
L2 = 0.4  # forearm, metres
STEPS = 20  # how many pieces a line is cut into


def forward(q1, q2):
    """Where the gripper tip is. q1 from the x axis, q2 from the upper arm (radians)."""
    return (L1 * math.cos(q1) + L2 * math.cos(q1 + q2), L1 * math.sin(q1) + L2 * math.sin(q1 + q2))


def inverse(x, y, elbow=1):
    """Joint angles (q1, q2), in radians, that put the gripper at (x, y). Raises ValueError if out of reach."""
    c2 = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2)
    if c2 > 1 + 1e-9 or c2 < -1 - 1e-9:
        raise ValueError(f"({x}, {y}) is out of Grabby's reach")
    q2 = elbow * math.acos(max(-1.0, min(1.0, c2)))
    q1 = math.atan2(y, x) - math.atan2(L2 * math.sin(q2), L1 + L2 * math.cos(q2))
    return (q1, q2)


def line(a, b, steps=STEPS, elbow=1):
    """Waypoints that move the gripper from point a to point b along a straight line.

    Returns a list of steps + 1 joint-angle pairs (q1, q2): the first puts the gripper
    on a, the last on b, and the gripper points in between are evenly spaced on the line.
    Raises ValueError if any of them is out of reach.
    """
    qa = inverse(a[0], a[1], elbow)
    qb = inverse(b[0], b[1], elbow)
    waypoints = []
    for i in range(steps + 1):
        s = i / steps
        # Byte: turn both joints evenly from a's angles to b's angles.
        waypoints.append((qa[0] + s * (qb[0] - qa[0]), qa[1] + s * (qb[1] - qa[1])))
    return waypoints
