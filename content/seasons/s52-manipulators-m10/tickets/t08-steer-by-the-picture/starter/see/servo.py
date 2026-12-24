"""Visual servoing: steer the camera until the box is in the middle of the picture."""
from see.camera import CX, CY, F


def speed(pixel, z, k=1.5):
    """The camera's speed (vx, vy) in m/s. It looks straight down from z metres above the box."""
    u, v = pixel
    vx = -k * (u - CX) * z / F
    vy = -k * (v - CY) * z / F
    return vx, vy
