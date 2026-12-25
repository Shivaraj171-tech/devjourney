"""Turn a recording into examples to learn from."""
from learn.table import look


def pairs(recording):
    """One (seen, step) for each moment that has a next one.

    recording: a dict with "box" (x, y) and "hands", the hand's place at every moment.
    seen: the way from the hand to the box. step: the step that belongs to it. Both (x, y) in metres.
    """
    box, hands = recording["box"], recording["hands"]
    out = []
    for k in range(len(hands) - 1):
        step = look(hands[k], hands[k + 1])
        out.append((look(hands[k], box), step))
    return out
