"""Aiming Grabby at a box the camera has found.

Angles are in degrees, anticlockwise from the x axis, like on a maths graph.
Positions are (x, y) in metres, with the shoulder at (0, 0).
"""
import math

TOLERANCE = 0.001  # metres: Rosa's 1 mm


def box_position(bearing_deg, distance):
    """Where a box is, as (x, y): `distance` metres from the shoulder, at `bearing_deg`."""
    bearing = math.radians(bearing_deg)
    return distance * math.cos(bearing), distance * math.sin(bearing)


def heading(x, y):
    """The angle in degrees, between -180 and 180, that points the arm at (x, y)."""
    return math.degrees(math.atan2(y, x))


def at_target(got, want):
    """True when the gripper `got` (x, y) is within 1 mm of the target `want` on both axes."""
    return abs(got[0] - want[0]) <= TOLERANCE and abs(got[1] - want[1]) <= TOLERANCE
