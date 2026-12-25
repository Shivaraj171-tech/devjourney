"""Sort the points into things."""
import math


def heaps(points, gap=0.02):
    """Lists of points. Points that are at most `gap` apart belong to one heap. The largest comes first."""
    left = list(points)
    out = []
    while left:
        first = left.pop(0)
        heap = [first]
        near = [q for q in left if math.dist(first, q) <= gap]
        heap += near
        left = [q for q in left if q not in near]
        out.append(heap)
    return sorted(out, key=len, reverse=True)
