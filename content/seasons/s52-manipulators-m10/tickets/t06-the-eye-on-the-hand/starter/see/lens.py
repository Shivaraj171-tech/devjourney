"""Undo the bending of a wide lens."""


def bend(point, k1):
    """What the lens does to a straight point (a, b) = (x / z, y / z)."""
    a, b = point
    factor = 1 + k1 * (a * a + b * b)
    return a * factor, b * factor


def straighten(bent, k1):
    """The point (a, b) that the lens bent to `bent`."""
    a, b = bent
    for _ in range(20):
        r2 = a * a + b * b
        a, b = bent[0] / (1 + k1 * r2), bent[1] / (1 + k1 * r2)
    return a, b
