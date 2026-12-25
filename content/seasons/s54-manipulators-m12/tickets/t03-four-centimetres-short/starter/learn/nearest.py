"""Copy the most similar moment."""
import math


def scales(pairs):
    """How much each seen number varies over all examples. Never 0."""
    columns = zip(*(seen for seen, _ in pairs))
    return [(max(column) - min(column)) or 1.0 for column in columns]


def nearest(pairs, seen):
    """The step of the example that looks most like `seen`."""
    scale = scales(pairs)

    def unlike(example):
        return math.hypot(*((a - b) / s for a, b, s in zip(example[0], seen, scale)))

    return min(pairs, key=unlike)[1]
