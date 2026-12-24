"""The dot product: how much one arrow lies along another."""
import math


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1]


def length(a):
    return math.sqrt(dot(a, a))


def angle_between(a, b):
    """The angle between two arrows, in degrees, from 0 to 180."""
    c = dot(a, b) / (length(a) * length(b))
    c = max(-1.0, min(1.0, c))  # rounding can push it a hair past 1
    return math.degrees(math.acos(c))
