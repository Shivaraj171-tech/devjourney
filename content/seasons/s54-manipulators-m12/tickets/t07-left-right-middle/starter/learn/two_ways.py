"""Learn from several people who do the same job in different ways."""
import math

from learn.nearest import scales


def choose(pairs, seen, k=4):
    """A step made from the k most similar examples."""
    scale = scales(pairs)

    def unlike(example):
        return math.hypot(*((a - b) / s for a, b, s in zip(example[0], seen, scale)))

    steps = [step for _, step in sorted(pairs, key=unlike)[:k]]
    return (sum(x for x, _ in steps) / len(steps), sum(y for _, y in steps) / len(steps))
