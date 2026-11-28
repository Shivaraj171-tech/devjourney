"""Grabby's arm, seen from above: two links joined at the elbow.

The shoulder sits at (0, 0). The upper arm is 1.0 m long, the forearm 0.8 m.
"""
UPPER_ARM = 1.0  # metres
FOREARM = 0.8  # metres


def max_reach():
    """How far the gripper gets from the shoulder with the arm straight, in metres."""
    reach = UPPER_ARM + FOREARM
    print("max reach:", reach)


def can_reach(distance):
    """True if a box `distance` metres from the shoulder is within Grabby's reach."""
    return distance <= max_reach()
