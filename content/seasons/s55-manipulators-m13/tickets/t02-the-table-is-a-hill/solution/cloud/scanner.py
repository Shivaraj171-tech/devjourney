"""The laser scanner: it measures along its beam."""
import math

from cloud.camera import CX, CY, F


def straight_out(distances):
    """Turn a picture of distances along the beam into depth, straight out of the lens. 0 stays 0."""
    depth = []
    for v, row in enumerate(distances):
        depth.append([d / math.hypot((u - CX) / F, (v - CY) / F, 1.0) for u, d in enumerate(row)])
    return depth
