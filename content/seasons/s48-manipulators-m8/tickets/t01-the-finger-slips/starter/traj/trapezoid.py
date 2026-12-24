"""The trapezoid: full acceleration, cruise at top speed, full braking.

    speed
     vmax |    ________
          |   /        \\
          |  /          \\
          |_/____________\\___ time
            0  ta    T-ta  T

The fastest rest-to-rest move under a speed limit and an acceleration limit.
"""
import math


def profile(D, vmax, amax):
    """(T, ta, v_peak) for a distance D >= 0: total time, ramp time, top speed reached."""
    if D * amax < vmax ** 2:  # too short to reach vmax: speed up, then brake at once
        v_peak = math.sqrt(D * amax)
        ta = v_peak / amax
        return 2 * ta, ta, v_peak
    ta = vmax / amax
    return D / vmax + ta, ta, vmax


def sample(t, D, vmax, amax):
    """(x, speed, acceleration) at time t of the move from 0 to D. D may be negative."""
    sign = 1.0 if D >= 0 else -1.0
    D = abs(D)
    T, ta, v = profile(D, vmax, amax)
    if t <= 0:
        x, xd, xdd = 0.0, 0.0, 0.0
    elif t >= T:
        x, xd, xdd = D, 0.0, 0.0
    elif t < ta:
        x, xd, xdd = 0.5 * amax * t ** 2, amax * t, amax
    elif t <= T - ta:
        x, xd, xdd = 0.5 * amax * ta ** 2 + v * (t - ta), v, 0.0
    else:
        left = T - t
        x, xd, xdd = D - 0.5 * amax * left ** 2, amax * left, -amax
    return sign * x, sign * xd, sign * xdd
