"""Tracking report: how far each joint was from the plan, tick by tick.

The plan and the encoder log are parallel lists, one angle per tick (0.05 s),
in degrees, oldest first.
"""


def tracking_errors(targets, actuals):
    """Actual minus target, tick by tick, in degrees.

    Positive: the joint is ahead of the plan. Negative: it is behind.
    """
    errors = []
    for target, actual in zip(targets, actuals):
        errors.append(target - actual)
    return errors


def worst_tick(errors):
    """The tick with the biggest error either way. Tick 0 is the first reading."""
    worst, worst_size = 0, 0.0
    for tick, error in enumerate(errors, start=1):
        if abs(error) > worst_size:
            worst, worst_size = tick, abs(error)
    return worst


def alarm(targets, actuals):
    """The line the pager sends: the worst error, which way it went, and when."""
    errors = tracking_errors(targets, actuals)
    tick = worst_tick(errors)
    error = errors[tick]
    way = "AHEAD of" if error > 0 else "BEHIND"
    return f"worst error {error:+.1f} deg (joint {way} plan) at tick {tick} (t={tick * 0.05:.2f}s)"
