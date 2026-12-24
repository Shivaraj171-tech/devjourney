"""Joints that start together and arrive together: ONE trapezoid, shared.

Every joint follows the same path parameter s(t), from 0 to 1: q(t) = q0 + s(t) (q1 - q0).
Joint j then moves at |D_j| ds/dt, so its own limits become limits on s:

    ds/dt   <= vmax_j / |D_j|        d²s/dt² <= amax_j / |D_j|        for every joint j

and s gets the tightest of them.
"""
from traj.trapezoid import profile, sample


def path_limits(q0, q1, vmax, amax):
    """(v_s, a_s): the speed and acceleration limits of s that keep every joint within its own."""
    D = [abs(b - a) for a, b in zip(q0, q1)]
    slowest = D.index(max(D))  # the joint with the furthest to go
    v_s = vmax[slowest] / D[slowest]
    a_s = amax[slowest] / D[slowest]
    return v_s, a_s


def sync_duration(q0, q1, vmax, amax):
    """How long the shared trapezoid takes (0 when the arm is already there)."""
    if max(abs(b - a) for a, b in zip(q0, q1)) <= 1e-12:
        return 0.0
    return profile(1.0, *path_limits(q0, q1, vmax, amax))[0]


def sync_move(q0, q1, vmax, amax, t):
    """(q, qdot) at time t of the synchronised move."""
    if max(abs(b - a) for a, b in zip(q0, q1)) <= 1e-12:
        return list(q0), [0.0] * len(q0)
    s, s_dot, _ = sample(t, 1.0, *path_limits(q0, q1, vmax, amax))
    return [a + s * (b - a) for a, b in zip(q0, q1)], [s_dot * (b - a) for a, b in zip(q0, q1)]
