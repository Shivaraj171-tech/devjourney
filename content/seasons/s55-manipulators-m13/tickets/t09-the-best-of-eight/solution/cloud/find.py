"""Find a part in any position."""
import math

from cloud.fit import middle, place
from cloud.settle import miss, settle


def guess(drawing, seen, angle):
    """A pose with this angle that lays the middle of the drawing on the middle of the seen points."""
    (sx, sy), (rx, ry) = middle(seen), place((angle, (0.0, 0.0)), middle(drawing))
    return angle, (sx - rx, sy - ry)


def find(drawing, seen, starts=8, limit=0.002):
    """The best pose from `starts` guesses all around, or None if its miss is above `limit` metres."""
    poses = [settle(drawing, seen, guess(drawing, seen, 2 * math.pi * k / starts)) for k in range(starts)]
    best = min(poses, key=lambda pose: miss(drawing, seen, pose))
    return best if miss(drawing, seen, best) <= limit else None
