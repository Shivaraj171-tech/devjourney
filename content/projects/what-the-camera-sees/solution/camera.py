"""The camera on the wrist. It looks straight down. Read only."""

WIDTH, HEIGHT = 80, 60  # the picture, in pixels
F = 75.0  # focal length, pixels
CX, CY = 39.5, 29.5  # the picture's middle
DISTANCE = 0.50  # from the lens to the tops of the boxes, metres
OFFSET = (0.08, 0.01)  # the lens in the hand's frame, metres
LIMIT = 128  # brighter than this is a box
SPECK = 12  # patches with fewer pixels are dust
