"""Distance sensor helpers.

The sensor on Grabby's gripper reports distances in millimetres, as whole numbers.
The arm code works in metres.
"""


def mm_to_m(mm):
    """Turn a sensor reading in millimetres into metres, for example 400 -> 0.4."""
    return mm / 1000
