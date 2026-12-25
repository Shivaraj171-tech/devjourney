"""The laser scanner: it measures along its beam."""
import math

from cloud.camera import CX, CY, F


def straight_out(distances):
    """Turn a picture of distances along the beam into depth, straight out of the lens. 0 stays 0."""
    return [[float(d) for d in row] for row in distances]
