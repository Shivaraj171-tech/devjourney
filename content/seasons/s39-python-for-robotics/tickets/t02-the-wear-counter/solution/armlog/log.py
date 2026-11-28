"""Grabby's joint log: one angle per tick, in degrees, oldest first.

The controller reads every joint 20 times a second (one tick is 0.05 s), so a
shoulder log looks like [0.0, 2.5, 5.0, 7.5, ...].
"""


def last_angle(angles):
    """Where the joint is now: the newest reading."""
    return angles[-1]


def peak(angles):
    """The largest angle in the log."""
    return max(angles)


def travel(angles):
    """How far the joint has turned in total, in degrees, counting every move.

    The gearbox is serviced every 50,000 degrees of travel. A move from 0 out to 40
    and back to 0 is 80 degrees of wear.
    """
    total = 0.0
    for i in range(len(angles) - 1):
        total += abs(angles[i + 1] - angles[i])
    return total
