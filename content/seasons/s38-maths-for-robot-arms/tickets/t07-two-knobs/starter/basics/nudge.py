"""Slopes with two knobs: what each joint does to the hand's height."""
import math

UPPER, FOREARM = 0.5, 0.4  # metres


def height(q1, q2):
    """How high the hand is, for two joint angles in radians."""
    return UPPER * math.sin(q1) + FOREARM * math.sin(q1 + q2)


def slopes(q1, q2):
    """(how fast the height grows with q1, how fast it grows with q2), each with the other held still."""
    n = 1e-6  # the nudge
    return 0.0, 0.0  # TODO


def predict_rise(q1, q2, turn1, turn2):
    """About how much the hand rises when the joints turn by turn1 and turn2 (small, radians)."""
    return 0.0  # TODO
