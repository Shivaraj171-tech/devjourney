"""Sensors that tremble. Read only."""
import random


def trembling(truth, spread, seed=1):
    """What a sensor reports: each true value plus some chance. `spread` is the standard deviation."""
    rng = random.Random(seed)
    return [value + rng.gauss(0, spread) for value in truth]
