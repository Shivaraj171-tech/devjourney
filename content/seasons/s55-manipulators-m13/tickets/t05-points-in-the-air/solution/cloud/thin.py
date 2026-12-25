"""Thin out a cloud: one point per cell of a grid."""
import math


def cell(point, size):
    """The number of the cell a point is in, one whole number per axis."""
    return tuple(math.floor(c / size) for c in point)


def thin(points, size):
    """One point for each cell that has any: the middle of the points in it."""
    cells = {}
    for p in points:
        cells.setdefault(cell(p, size), []).append(p)
    return [tuple(sum(c) / len(group) for c in zip(*group)) for group in cells.values()]
