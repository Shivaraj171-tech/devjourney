"""Lab 37 reference solution: from a depth picture to the things on a table."""

from __future__ import annotations

import numpy as np


def cloud(depth, K) -> np.ndarray:
    """(N, 3) points in the camera frame, one for each pixel that has an answer, row by row. 0 is no answer."""
    v, u = np.nonzero(depth)
    z = np.asarray(depth, dtype=float)[v, u]
    return np.column_stack([(u - K[0, 2]) * z / K[0, 0], (v - K[1, 2]) * z / K[1, 1], z])


def thin(points, size: float) -> np.ndarray:
    """One point for each cube of a grid that holds any: the mean of the points in it. The cube's number is
    floor(coordinate / size) on each axis."""
    points = np.asarray(points, dtype=float)
    _, cube, count = np.unique(np.floor(points / size).astype(int), axis=0, return_inverse=True, return_counts=True)
    total = np.zeros((len(count), 3))
    np.add.at(total, cube.ravel(), points)
    return total / count[:, None]


def best_plane(points):
    """(n, d): the plane n . p = d with the smallest squared distances to the points. n has length 1 and
    points up (n[2] > 0)."""
    points = np.asarray(points, dtype=float)
    middle = points.mean(axis=0)
    n = np.linalg.svd(points - middle, full_matrices=False)[2][-1]
    n = -n if n[2] < 0 else n
    return n, float(n @ middle)


def heights(plane, points) -> np.ndarray:
    """(N,) how far each point is above the plane. Negative is below."""
    n, d = plane
    return np.asarray(points) @ n - d


def tries_needed(share: float, sure: float = 0.999) -> int:
    """How many random triples you need so that, with probability `sure`, at least one of them has all three
    points on the table, if a share of the points is on it."""
    return int(np.ceil(np.log(1 - sure) / np.log(1 - share**3)))


def find_table(points, rng, tries: int = 60, close: float = 0.005):
    """RANSAC: a plane through each of `tries` random triples, keep the one with the most points within
    `close` of it, then best_plane of those points. Triples that (nearly) lie in line don't count."""
    points = np.asarray(points, dtype=float)
    most, best = -1, None
    for _ in range(tries):
        a, b, c = points[rng.choice(len(points), 3, replace=False)]
        n = np.cross(b - a, c - a)
        if np.linalg.norm(n) < 1e-9:
            continue
        n = n / np.linalg.norm(n)
        near = np.abs(heights((n, n @ a), points)) <= close
        if near.sum() > most:
            most, best = near.sum(), near
    return best_plane(points[best])


def heaps(points, gap: float, fewest: int = 10) -> list:
    """Lists of points, as arrays, largest first. Two points at most `gap` apart belong to the same heap, and
    so does everything that hangs together through such steps. Heaps with less than `fewest` points are dropped."""
    points = np.asarray(points, dtype=float)
    left, out = np.ones(len(points), dtype=bool), []
    while left.any():
        new = np.array([np.argmax(left)])
        left[new] = False
        heap = [new]
        while len(new):
            rest = np.flatnonzero(left)
            near = np.min(np.linalg.norm(points[rest, None] - points[new], axis=2), axis=1) <= gap if len(rest) else np.zeros(0, bool)
            new = rest[near]
            left[new] = False
            heap.append(new)
        heap = np.concatenate(heap)
        if len(heap) >= fewest:
            out.append(points[heap])
    return sorted(out, key=len, reverse=True)


def box_around(points, plane, steps: int = 180) -> dict:
    """The smallest upright box around a heap. Lay the points flat on the plane, try `steps` angles from 0 to
    90 degrees (90 not included) and keep the rectangle with the smallest area.

    Returns {"centre": (3,) on the plane, "yaw": the angle of its long side in (-pi/2, pi/2],
             "size": (long, short, height)}. Angles are measured from flat_axes(plane)."""
    ex, ey, n = flat_axes(plane)
    points = np.asarray(points, dtype=float)
    flat = np.column_stack([points @ ex, points @ ey])
    best = None
    for angle in np.pi / 2 * np.arange(steps) / steps:
        turn = np.array([[np.cos(angle), np.sin(angle)], [-np.sin(angle), np.cos(angle)]])
        low, high = (flat @ turn.T).min(axis=0), (flat @ turn.T).max(axis=0)
        area = np.prod(high - low)
        if best is None or area < best[0]:
            best = area, angle, turn.T @ (low + high) / 2, high - low
    _, yaw, middle, size = best
    if size[1] > size[0]:
        yaw, size = yaw + np.pi / 2, size[::-1]
    yaw = yaw - np.pi if yaw > np.pi / 2 else yaw
    return {"centre": middle[0] * ex + middle[1] * ey + plane[1] * n, "yaw": float(yaw),
            "size": np.array([size[0], size[1], heights(plane, points).max()])}


def flat_axes(plane):
    """(ex, ey, n): two directions in the plane and its normal. ex is the base's x axis, laid flat."""
    n = plane[0]
    ex = np.array([1.0, 0, 0]) - n[0] * n
    ex /= np.linalg.norm(ex)
    return ex, np.cross(n, ex), n
