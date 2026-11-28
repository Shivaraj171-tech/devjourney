"""The shoulder's new encoder. It reports raw counts, 4000 per full turn, not degrees.

Logs are lists, one value per tick (0.05 s), oldest first.
"""
COUNTS_PER_TURN = 4000


def counts_to_degrees(counts):
    """The encoder log (raw counts) as angles in degrees: 1000 counts is 90.0."""
    return [c * 360 / COUNTS_PER_TURN for c in counts]


def ticks_off_target(errors, tolerance):
    """Every tick (0 is the first) whose error is more than `tolerance` degrees either way."""
    return [tick for tick, error in enumerate(errors) if abs(error) > tolerance]
