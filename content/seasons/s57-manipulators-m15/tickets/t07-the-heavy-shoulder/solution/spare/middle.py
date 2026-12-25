"""A wish: keep every joint away from its stops."""


def to_middle(q, stops, pull=1.0):
    """Joint speeds towards the middle of each joint's range. stops: (low, high) for each joint.

    A joint at a stop gets `pull` times half its range, one in the middle gets 0.
    """
    return [pull * ((low + high) / 2 - angle) for angle, (low, high) in zip(q, stops)]


def used(q, stops):
    """How much of its room each joint has used: 0 in the middle, 1 at a stop."""
    return [abs(2 * a - low - high) / (high - low) for a, (low, high) in zip(q, stops)]
