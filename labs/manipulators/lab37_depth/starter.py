"""Lab 37: from a depth picture to the things on a table.

A depth picture is (rows, columns) in metres, straight out of the lens. 0 means that there was no answer.
K is the camera matrix of lab 31. A plane is (n, d): all points with n . p = d, with n of length 1.
"""

from __future__ import annotations

import numpy as np


def cloud(depth, K) -> np.ndarray:
    """(N, 3) points in the camera frame, one for each pixel that has an answer, row by row. 0 is no answer."""
    # TODO: README step 1
    raise NotImplementedError("cloud")


def thin(points, size: float) -> np.ndarray:
    """One point for each cube of a grid that holds any: the mean of the points in it. The cube's number is
    floor(coordinate / size) on each axis."""
    # TODO: README step 2
    raise NotImplementedError("thin")


def best_plane(points):
    """(n, d): the plane n . p = d with the smallest squared distances to the points. n has length 1 and
    points up (n[2] > 0)."""
    # TODO: README step 3
    raise NotImplementedError("best plane")


def heights(plane, points) -> np.ndarray:
    """(N,) how far each point is above the plane. Negative is below."""
    # TODO: README step 3
    raise NotImplementedError("heights")


def tries_needed(share: float, sure: float = 0.999) -> int:
    """How many random triples you need so that, with probability `sure`, at least one of them has all three
    points on the table, if a share of the points is on it."""
    # TODO: README step 4
    raise NotImplementedError("tries needed")


def find_table(points, rng, tries: int = 60, close: float = 0.005):
    """RANSAC: a plane through each of `tries` random triples, keep the one with the most points within
    `close` of it, then best_plane of those points. Triples that (nearly) lie in line don't count."""
    # TODO: README step 4
    raise NotImplementedError("find table")


def heaps(points, gap: float, fewest: int = 10) -> list:
    """Lists of points, as arrays, largest first. Two points at most `gap` apart belong to the same heap, and
    so does everything that hangs together through such steps. Heaps with less than `fewest` points are dropped."""
    # TODO: README step 5
    raise NotImplementedError("heaps")


def box_around(points, plane, steps: int = 180) -> dict:
    """The smallest upright box around a heap. Lay the points flat on the plane, try `steps` angles from 0 to
    90 degrees (90 not included) and keep the rectangle with the smallest area.

    Returns {"centre": (3,) on the plane, "yaw": the angle of its long side in (-pi/2, pi/2],
             "size": (long, short, height)}. Angles are measured from flat_axes(plane)."""
    # TODO: README step 6
    raise NotImplementedError("box around")


def flat_axes(plane):
    """(ex, ey, n): two directions in the plane and its normal. ex is the base's x axis, laid flat."""
    n = plane[0]
    ex = np.array([1.0, 0, 0]) - n[0] * n
    ex /= np.linalg.norm(ex)
    return ex, np.cross(n, ex), n
