"""Find the camera's focal length from dots at known places."""
import math

from see.camera import CX, CY


def fit(points, pixels):
    """The focal length that fits best.

    points: (x, y, z) of each dot in the camera's axes. pixels: the (u, v) it landed on.
    """
    return 600.0  # TODO


def error(f, points, pixels):
    """The reprojection error of f: root of the mean squared distance, in pixels."""
    return 0.0  # TODO
