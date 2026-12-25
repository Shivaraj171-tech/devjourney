"""Plan several steps at once."""
from learn.pairs import pairs
from learn.table import look, move


def plans(recording, k):
    """One (seen, the next k steps) per moment. After the end of the recording the hand rests."""
    examples = pairs(recording)
    steps = [step for _, step in examples] + [(0.0, 0.0)] * k
    return [(seen, steps[i:i + k]) for i, (seen, _) in enumerate(examples)]


def drive_plan(planner, hand, box, steps):
    """The hand's places, one more than `steps`. planner: turns a view into a list of steps."""
    way = [hand]
    while len(way) <= steps:
        for step in planner(look(way[-1], box)):
            way.append(move(way[-1], step))
    return way[:steps + 1]
