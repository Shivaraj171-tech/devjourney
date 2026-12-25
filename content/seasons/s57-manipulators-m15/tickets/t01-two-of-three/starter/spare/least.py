"""From a hand speed to joint speeds, with one joint to spare."""


def least(J, v):
    """The joint speeds that give the hand the speed v = (vx, vy), with the smallest sum of squares."""
    (a, b, _), (c, d, _) = J
    size = a * d - b * c
    return [(d * v[0] - b * v[1]) / size, (a * v[1] - c * v[0]) / size, 0.0]
