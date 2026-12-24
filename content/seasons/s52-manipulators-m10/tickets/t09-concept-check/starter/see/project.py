"""From a point in front of the camera to a pixel."""
from see.camera import CX, CY, F


def to_pixel(point):
    """The pixel (u, v) of a point (x, y, z) in the camera's axes, in metres."""
    x, y, z = point
    return CX + F * x / z, CY + F * y / z
