"""Where a stick ends, from its length and its angle."""
import math


def end_of(length, angle_deg):
    """The end (x, y) of a stick that starts at (0, 0).

    angle_deg is measured from the x axis, anticlockwise.
    """
    a = math.radians(angle_deg)
    x = length * math.cos(a)
    y = length * math.sin(a)
    return x, y
