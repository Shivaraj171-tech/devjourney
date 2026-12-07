"""Grabby's two-link arm: where is the gripper for given joint angles?"""

import math

L1 = 0.5  # upper arm, metres
L2 = 0.3  # forearm, metres (measured before the new forearm was fitted)


def elbow(q1):
    """Where the elbow is. q1: the shoulder angle in radians, from the x axis."""
    return (L1 * math.cos(q1), L1 * math.sin(q1))


def forward(q1, q2):
    """Where the gripper tip is. q1 from the x axis, q2 from the upper arm (radians)."""
    ex, ey = elbow(q1)
    # The forearm's direction is q1 + q2: q2 is measured from the upper arm, not from x.
    return (ex + L2 * math.cos(q1 + q2), ey + L2 * math.sin(q1 + q2))
