"""The two-link arm of cell 3 and the posts it must not touch. Read only."""
import math

UPPER, FOREARM = 0.5, 0.4  # link lengths, metres
HALF_WIDTH = 0.04  # a link is 8 cm thick
POSTS = [(0.30, 0.65, 0.04), (-0.62, 0.35, 0.04)]  # x, y, radius, metres


def joints(q):
    """Shoulder, elbow and hand for the joint angles q = (q1, q2) in radians."""
    q1, q2 = q
    elbow = (UPPER * math.cos(q1), UPPER * math.sin(q1))
    hand = (elbow[0] + FOREARM * math.cos(q1 + q2), elbow[1] + FOREARM * math.sin(q1 + q2))
    return (0.0, 0.0), elbow, hand


def pose(q1_deg, q2_deg):
    """Joint angles from degrees."""
    return math.radians(q1_deg), math.radians(q2_deg)
