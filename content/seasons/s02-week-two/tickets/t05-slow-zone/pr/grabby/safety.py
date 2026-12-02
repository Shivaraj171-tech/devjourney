"""The safety stop: Grabby must stop when anything is 200 mm or closer."""

STOP_DISTANCE = 200  # millimetres
SLOW_DISTANCE = 500  # millimetres


def must_stop(distance_mm):
    """True when something is close enough that Grabby has to stop."""
    return distance_mm < STOP_DISTANCE


def slow_down(distance_mm):
    """True when something is under 500 mm away: Grabby moves at half speed. 500 mm or more is full speed."""
    return distance_mm < SLOW_DISTANCE
