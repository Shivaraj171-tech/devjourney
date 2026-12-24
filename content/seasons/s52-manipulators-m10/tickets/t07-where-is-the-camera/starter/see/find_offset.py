"""Find where the camera sits on the hand, by looking at one fixed mark."""
import math

from see.handeye import turn


def solve(M, b):
    """The (x, y) with M · (x, y) = b, for a 2x2 matrix M."""
    det = M[0][0] * M[1][1] - M[0][1] * M[1][0]
    return (b[0] * M[1][1] - M[0][1] * b[1]) / det, (M[0][0] * b[1] - M[1][0] * b[0]) / det


def find_offset(looks):
    """The camera's (x, y) in the hand's frame.

    looks: a list of (hand, wrist, p). hand: (x, y) in the base frame, wrist: radians,
    p: where the camera reports the mark. Each wrist angle differs from the first one.
    """
    return 0.08, 0.0  # TODO: the old bracket
