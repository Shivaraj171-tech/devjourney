"""Grabby's two-link arm: where is the gripper for given joint angles?"""

import math

L1 = 0.5  # upper arm, metres
L2 = 0.4  # forearm, metres


def elbow(q1):
    """Where the elbow is. q1: the shoulder angle in radians, from the x axis.

    Return a pair (x, y).
    """
    return (0.0, 0.0)  # your code here


def forward(q1, q2):
    """Where the gripper tip is. q1 from the x axis, q2 from the upper arm (radians).

    Return a pair (x, y). You may call elbow(q1).
    """
    return (0.0, 0.0)  # your code here
