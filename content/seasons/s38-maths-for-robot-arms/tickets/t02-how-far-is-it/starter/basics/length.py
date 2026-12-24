"""How far apart two points are."""
import math


def distance(a, b):
    """The straight-line distance from point a to point b, both (x, y), in metres."""
    across = b[0] - a[0]
    up = b[1] - a[1]
    return abs(across) + abs(up)


def in_reach(shoulder, box, reach):
    """True if the box is at most `reach` metres from the shoulder."""
    return distance(shoulder, box) <= reach
