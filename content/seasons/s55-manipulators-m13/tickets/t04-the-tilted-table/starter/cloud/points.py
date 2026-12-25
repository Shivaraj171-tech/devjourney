"""From a depth picture to places in front of the camera."""
import math

from cloud.camera import CX, CY, F


def cloud(picture):
    """One (x, y, z) in metres for each pixel that has an answer. z points straight out of the lens."""
    points = []
    for v, row in enumerate(picture):
        for u, z in enumerate(row):
            if z > 0:
                points.append(((u - CX) * z / F, (v - CY) * z / F, z))
    return points


def closest(points):
    """How far the nearest thing is from the lens. Without any point: infinitely far."""
    return min((math.hypot(*p) for p in points), default=math.inf)
