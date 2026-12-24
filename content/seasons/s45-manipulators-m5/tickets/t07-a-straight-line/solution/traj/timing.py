"""A move is a PATH and a TIMING, kept apart.

    path:    q(s) = q0 + s (q1 - q0)        where: s runs from 0 (start) to 1 (goal)
    timing:  s(t)                           when:  how far along the path at time t

The joint speeds follow from the chain rule:

    dq/dt = ds/dt (q1 - q0)

This file has the simplest timing there is, s = t / T: constant speed from start to goal.
"""


def linear(t, T):
    """(s, ds/dt) at time t of a move that lasts T seconds. At rest before 0 and after T."""
    if t < 0:
        return 0.0, 0.0
    if t > T:
        return 1.0, 0.0
    return t / T, 1 / T


def move(q0, q1, t, T, timing=linear):
    """(q, qdot) at time t: joint angles in rad, joint speeds in rad/s."""
    s, s_dot = timing(t, T)[:2]
    q = [a + s * (b - a) for a, b in zip(q0, q1)]
    qdot = [s_dot * (b - a) for a, b in zip(q0, q1)]
    return q, qdot
