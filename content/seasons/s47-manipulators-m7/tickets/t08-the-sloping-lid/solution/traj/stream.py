"""The last step before the motors: turn IK samples into set-points, tick by tick.

atan2-based IK reports every angle in (-pi, pi]. A joint that turns steadily past 180° is
reported as 178°, 179°, -179°, -178°: the same poses, but as NUMBERS the list jumps by 358°,
and the interpolator below would drive the joint all the way back round.
Grabby-6's joints can turn ±360°, so a joint may simply carry on past 180°.
"""
import math

from ik.two_link_ik import wrap

JOINT_RANGE = 2 * math.pi  # ±360° on every joint


def continuous(Q):
    """The same poses as Q, with each joint's angles continuing from the sample before."""
    out = [list(Q[0])]
    for q in Q[1:]:
        out.append([p + wrap(x - p) for x, p in zip(q, out[-1])])
    return out


def in_range(Q):
    """True when every joint of every sample is within ±360°."""
    return all(abs(x) <= JOINT_RANGE for q in Q for x in q)


def set_points(Q, ticks=8):
    """What the motors get: `ticks` straight joint-space steps between consecutive samples."""
    Q = continuous(Q)
    out = [Q[0]]
    for a, b in zip(Q, Q[1:]):
        out += [[x + (y - x) * k / ticks for x, y in zip(a, b)] for k in range(1, ticks + 1)]
    return out
