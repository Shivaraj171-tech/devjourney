"""Let a copy steer the hand."""
import math

from learn.pairs import pairs
from learn.table import look, move


def drive(policy, hand, box, steps):
    """The hand's places, one more than `steps`, when `policy` turns each view into a step."""
    way = [hand]
    for _ in range(steps):
        way.append(move(way[-1], policy(look(way[-1], box))))
    return way


def drift(policy, recording):
    """How far the copy gets from the recording at most when it steers by itself, in metres."""
    hands = recording["hands"]
    way = drive(policy, hands[0], recording["box"], len(hands) - 1)
    return max(math.dist(a, b) for a, b in zip(way, hands))
