"""Find the camera's focal length from dots at known places."""
import math

from see.camera import CX, CY


def fit(points, pixels):
    """The focal length that fits best.

    points: (x, y, z) of each dot in the camera's axes. pixels: the (u, v) it landed on.
    """
    pairs = []
    for (x, y, z), (u, v) in zip(points, pixels):
        pairs += [(x / z, u - CX), (y / z, v - CY)]
    return sum(a * b for a, b in pairs) / sum(a * a for a, _ in pairs)


def error(f, points, pixels):
    """The reprojection error of f: root of the mean squared distance, in pixels."""
    total = 0.0
    for (x, y, z), (u, v) in zip(points, pixels):
        total += (CX + f * x / z - u) ** 2 + (CY + f * y / z - v) ** 2
    return math.sqrt(total / len(points))
