"""A camera on the hand: from what it sees to where that is for the arm. Seen from above."""
import math

OFFSET = (0.08, 0.0)  # the camera's place in the hand's frame, metres


def turn(p, angle):
    c, s = math.cos(angle), math.sin(angle)
    return c * p[0] - s * p[1], s * p[0] + c * p[1]


def to_base(p, hand, wrist, offset=OFFSET):
    """The point p = (x, y) that the camera reports, in the base frame.

    hand: the hand's (x, y) in the base frame. wrist: how far the hand is turned, radians.
    """
    x, y = turn((offset[0] + p[0], offset[1] + p[1]), wrist)
    return hand[0] + x, hand[1] + y
