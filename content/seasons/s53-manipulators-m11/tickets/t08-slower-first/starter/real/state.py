"""Read the arm's joints from a message."""
from real.arm import JOINTS


def in_order(message):
    """The joint angles from base to hand, in the order of JOINTS (radians)."""
    angle = dict(zip(message.name, message.position))
    return [angle[j] for j in JOINTS]
