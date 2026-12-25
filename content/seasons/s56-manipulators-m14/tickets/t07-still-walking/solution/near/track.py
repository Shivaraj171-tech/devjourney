"""Follow something that moves, with a guess and a measurement."""
import math

from near.blend import blend


def track(steps, readings, step_spread, reading_spread):
    """[(value, spread)] for each moment, starting from the first reading.

    steps[k]: how far it should have moved since the moment before. steps[0] isn't used.
    """
    value, spread = readings[0], reading_spread
    out = [(value, spread)]
    for step, reading in zip(steps[1:], readings[1:]):
        value, spread = value + step, math.hypot(spread, step_spread)
        value, spread = blend(value, spread, reading, reading_spread)
        out.append((value, spread))
    return out
