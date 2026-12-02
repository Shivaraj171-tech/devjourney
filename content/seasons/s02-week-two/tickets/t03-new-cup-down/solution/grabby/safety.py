"""The safety stop: Grabby must stop when anything is 200 mm or closer."""

STOP_DISTANCE = 200  # millimetres


def must_stop(distance_mm):
    """True when something is close enough that Grabby has to stop."""
    if distance_mm <= STOP_DISTANCE:
        return True
    return False
