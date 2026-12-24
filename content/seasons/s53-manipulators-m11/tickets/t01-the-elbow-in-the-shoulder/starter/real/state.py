"""Read the arm's joints from a message."""
from real.arm import JOINTS


def in_order(message):
    """The joint angles from base to hand, in the order of JOINTS (radians)."""
    return list(message.position)
