"""Vectors: arrows made of an across part and an up part."""


def add(a, b):
    """Arrow a, then arrow b."""
    return a[0] + b[0], a[1] + b[1]


def subtract(a, b):
    """The arrow from b to a."""
    return a[0] - b[0], a[1] - b[1]


def scale(k, a):
    """Arrow a, k times as long."""
    return k * a[0], k * a[1]


def step_towards(gripper, box, share):
    """Where the gripper is after moving `share` of the way to the box (0 to 1)."""
    way = subtract(box, gripper)
    return add(gripper, scale(share, way))
