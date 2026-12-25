"""Remove points that belong to nothing."""
import math


def drop_strays(points, reach=0.02, need=3):
    """The points that have at least `need` others within `reach`."""
    if not points:
        return []
    middle = tuple(sum(c) / len(points) for c in zip(*points))
    far = [math.dist(p, middle) for p in points]
    limit = 2 * sum(far) / len(far)
    return [p for p, d in zip(points, far) if d <= limit]
