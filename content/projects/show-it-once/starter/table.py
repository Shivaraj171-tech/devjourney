"""A table with a box and a bin, and Rosa. Read only. Lengths in metres."""
import math

STEP = 0.02     # the hand moves at most this far per moment
NEAR = 0.015    # the fingers catch the box from this close


class Table:
    """`look()` tells what the camera and the fingers report. `do()` carries out one step."""

    def __init__(self, box, bin, hand=(0.0, 0.0)):
        self.box, self.bin, self.hand = tuple(box), tuple(bin), tuple(hand)
        self.fingers = 0.0  # 0 is open, 1 is closed. Closing takes four moments.
        self.held = False

    def look(self):
        """(way to the box x, y, way to the bin x, y, fingers)"""
        return (self.box[0] - self.hand[0], self.box[1] - self.hand[1],
                self.bin[0] - self.hand[0], self.bin[1] - self.hand[1], self.fingers)

    def do(self, step):
        """step: (x, y, fingers). fingers: 1 closes them, 0 opens them."""
        x, y, close = step
        length = math.hypot(x, y)
        if length > STEP:
            x, y = x * STEP / length, y * STEP / length
        self.hand = (self.hand[0] + x, self.hand[1] + y)
        self.fingers = min(1.0, self.fingers + 0.25) if close >= 0.5 else 0.0
        if self.fingers == 1.0 and math.dist(self.hand, self.box) <= NEAR:
            self.held = True
        if self.fingers == 0.0:
            self.held = False
        if self.held:
            self.box = self.hand

    def packed(self):
        """Is the box in the bin, and let go?"""
        return not self.held and math.dist(self.box, self.bin) <= 0.03


def rosa(seen):
    """The step Rosa takes for a view."""
    bx, by, tx, ty, fingers = seen
    if math.hypot(bx, by) > 0.001 and fingers < 1:
        return toward(bx, by) + (0.0,)
    if fingers < 1:
        return (0.0, 0.0, 1.0)
    return toward(tx, ty) + (1.0 if math.hypot(tx, ty) > 0.001 else 0.0,)


def toward(x, y):
    length = math.hypot(x, y)
    share = min(1.0, STEP / length) if length else 0.0
    return (x * share, y * share)


def show(box, bin):
    """Rosa packs one box. The recording: one (view, step) after the other."""
    table, recording = Table(box, bin), []
    while not table.packed():
        seen = table.look()
        recording.append((seen, rosa(seen)))
        table.do(rosa(seen))
    return recording
