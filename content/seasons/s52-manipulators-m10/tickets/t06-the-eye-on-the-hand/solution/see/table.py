"""From a pixel to a place on the table. The camera looks straight down."""
from see.camera import CX, CY, F

CAMERA_HEIGHT = 1.2  # metres from the table to the lens


def to_table(pixel, box_height=0.0):
    """Where the thing at this pixel is: (x, y) in metres from the point below the lens.

    box_height: how high above the table the camera sees it, in metres.
    """
    u, v = pixel
    z = CAMERA_HEIGHT - box_height
    return (u - CX) * z / F, (v - CY) * z / F
