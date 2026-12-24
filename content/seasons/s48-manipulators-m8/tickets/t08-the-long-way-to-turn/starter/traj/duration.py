"""How short can a move be? The timing's PEAKS against the motor's limits.

A rest-to-rest move of distance D in T seconds with timing s(t) has

    peak speed         = c_v D / T
    peak acceleration  = c_a D / T²

where c_v and c_a depend only on the shape of the timing. Keeping both under the limits
gives one lower bound on T each, and the move needs the larger of the two.
"""
import math

PEAKS = {
    "cubic": (1.5, 6.0),
    "quintic": (15 / 8, 10 / math.sqrt(3)),
}


def min_duration(D, vmax, amax, kind="quintic"):
    """The shortest T (seconds) for a move of distance D with |speed| <= vmax, |accel| <= amax."""
    c_v, c_a = PEAKS[kind]
    D = abs(D)
    T_speed = c_v * D / vmax
    T_accel = math.sqrt(c_a * D / amax)
    return max(T_speed, T_accel)


def move_duration(q0, q1, vmax, amax, kind="quintic"):
    """The shortest T for the whole arm: every joint shares it, so the neediest joint decides."""
    return max(min_duration(b - a, v, acc, kind) for a, b, v, acc in zip(q0, q1, vmax, amax))
