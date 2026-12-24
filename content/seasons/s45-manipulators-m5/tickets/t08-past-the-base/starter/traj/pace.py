"""Pacing a path: measure what the JOINTS do, then slow the whole move down until it fits.

Q is a list of joint vectors, one every dt seconds. Central differences give the speeds
and accelerations; the worst ratio against the limits says how far over the move is.
Stretching the time by k (same path, k times as long) divides every speed by k and every
acceleration by k², so

    k = max(1, speed ratio, sqrt(acceleration ratio))
"""
import math


def worst_ratios(Q, dt, vmax, amax):
    """(r_v, r_a): the largest |qdot_j| / vmax_j and |qddot_j| / amax_j over the whole move."""
    n = len(Q) - 1
    r_v = max(abs(b - a) / (n * dt) / v_lim for a, b, v_lim in zip(Q[0], Q[-1], vmax))
    r_a = 0.0
    for before, now, after in zip(Q, Q[1:], Q[2:]):
        for b, q, a, a_lim in zip(before, now, after, amax):
            r_a = max(r_a, abs(a - 2 * q + b) / dt ** 2 / a_lim)
    return r_v, r_a


def stretch(r_v, r_a):
    """How many times longer the move must take to respect both limits (never shorter: >= 1)."""
    return math.sqrt(max(1.0, r_v, r_a))


def safe_duration(Q, T, vmax, amax):
    """The duration that makes the T-second move Q (evenly timed samples) respect the limits."""
    r_v, r_a = worst_ratios(Q, T / (len(Q) - 1), vmax, amax)
    return T * stretch(r_v, r_a)
