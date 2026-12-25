"""The table, the box and Rosa's hand. Read only. Lengths in metres, one moment is a tenth of a second."""
import math

BUMP = 0.12  # Rosa's way to the box curves round the scale: this high in the middle


def look(hand, box):
    """What the camera on the hand sees: the way from the hand to the box."""
    return (box[0] - hand[0], box[1] - hand[1])


def move(hand, step):
    return (hand[0] + step[0], hand[1] + step[1])


def rosa(seen):
    """The step Rosa would take: along her curve, and back to it when the hand is beside it."""
    dx, dy = seen
    if dx <= 1e-9:
        return (0.0, 0.0)
    forward = min(0.01, dx)
    curve = BUMP * math.sin(math.pi * min(0.5, dx - forward) / 0.5)
    side = curve + dy
    return (forward, max(-0.015, min(0.015, side)))
