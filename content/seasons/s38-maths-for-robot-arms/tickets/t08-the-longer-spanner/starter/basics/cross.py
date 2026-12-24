"""The cross product: how much a push turns something."""


def turning(r, f):
    """The torque of push f (in newtons) at the end of arrow r (in metres), in N m.

    Plus is anticlockwise, minus is clockwise.
    """
    return r[1] * f[0] - r[0] * f[1]
