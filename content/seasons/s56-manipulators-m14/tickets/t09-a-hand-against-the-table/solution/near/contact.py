"""How fast may the arm be when it touches somebody? Forces in N, masses in kg, springs in N/m."""
import math


def arm_mass(moving_parts, load):
    """What the arm weighs in a bump: half of its moving parts, and all of its load."""
    return moving_parts / 2 + load


def together(arm, body=None):
    """The mass that counts when the arm meets a part of the body. body=None: it is clamped and can't give way."""
    if body is None:
        return arm
    return 1 / (1 / arm + 1 / body)


def top_speed(force, spring, arm, body=None):
    """The highest speed in m/s at which the touch stays below `force`. spring: how stiff the body part is."""
    return force / math.sqrt(spring * together(arm, body))
