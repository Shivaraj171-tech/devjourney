"""Remove points that belong to nothing."""
import math


def drop_strays(points, reach=0.02, need=3):
    """The points that have at least `need` others within `reach`."""
    kept = []
    for i, p in enumerate(points):
        others = sum(math.dist(p, q) <= reach for j, q in enumerate(points) if j != i)
        if others >= need:
            kept.append(p)
    return kept
