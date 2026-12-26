"""Lab 38 reference solution: lay a drawing over the points of a part, in three dimensions."""

from __future__ import annotations

import numpy as np

from labs.manipulators.lab05_transforms.solution import make_transform, transform_points
from labs.manipulators.lab07_poe.solution import exp_se3


def rigid_fit(P, Q) -> np.ndarray:
    """The transform T that brings P[i] as close as possible to Q[i], all together (least squares)."""
    P, Q = np.asarray(P, dtype=float), np.asarray(Q, dtype=float)
    p, q = P.mean(axis=0), Q.mean(axis=0)
    U, _, Vt = np.linalg.svd((P - p).T @ (Q - q))
    D = np.diag([1.0, 1.0, np.sign(np.linalg.det(Vt.T @ U.T))])
    R = Vt.T @ D @ U.T
    return make_transform(R, q - R @ p)


def nearest(A, B):
    """(index, distance): for each point of A the nearest point of B."""
    A, B = np.asarray(A, dtype=float), np.asarray(B, dtype=float)
    squared = (A**2).sum(axis=1)[:, None] + (B**2).sum(axis=1) - 2 * A @ B.T
    index = np.argmin(squared, axis=1)
    return index, np.linalg.norm(A - B[index], axis=1)


def normals(points, k: int = 9) -> np.ndarray:
    """(N, 3) unit normals: for each point the direction in which its k nearest points (itself included) spread
    least. The sign is open."""
    points = np.asarray(points, dtype=float)
    squared = np.sum((points[:, None] - points) ** 2, axis=2)
    group = points[np.argsort(squared, axis=1)[:, :k]]
    group = group - group.mean(axis=1, keepdims=True)
    return np.linalg.svd(group)[2][:, -1]


def slide_step(P, Q, N) -> np.ndarray:
    """The small motion exp([V]) that makes the distances of the points P from the planes through Q with normals
    N smallest: solve n . (p + w x p + v - q) = 0 for V = (w, v) in least squares."""
    P, Q, N = (np.asarray(x, dtype=float) for x in (P, Q, N))
    A = np.hstack([np.cross(P, N), N])
    b = np.sum(N * (Q - P), axis=1)
    return exp_se3(np.linalg.lstsq(A, b, rcond=None)[0], 1.0)


def settle(drawing, seen, T, rounds: int, way: str = "point", N=None) -> np.ndarray:
    """ICP: from a rough pose T of the drawing, `rounds` times: bring the seen points into the drawing's frame,
    give each its nearest point of the drawing, and move. way "point" uses rigid_fit, "plane" uses slide_step
    with the drawing's normals N. Returns the pose of the drawing."""
    back = np.linalg.inv(T)                        # brings seen points into the drawing's frame
    for _ in range(rounds):
        P = transform_points(back, seen)
        i, _ = nearest(P, drawing)
        back = (rigid_fit(P, drawing[i]) if way == "point" else slide_step(P, drawing[i], N[i])) @ back
    return np.linalg.inv(back)


def miss(drawing, seen, T) -> float:
    """Root mean square distance from the seen points to the drawing laid at T [m]."""
    return float(np.sqrt(np.mean(nearest(transform_points(np.linalg.inv(T), seen), drawing)[1] ** 2)))


def guesses(drawing, seen, plane, starts: int) -> list:
    """`starts` upright poses, turned evenly all around about the table's normal. Each stands on the table with
    the middle of the drawing over the middle of the seen points."""
    n, d = plane
    ex = np.array([1.0, 0, 0]) - n[0] * n
    ex /= np.linalg.norm(ex)
    out = []
    for k in range(starts):
        a = 2 * np.pi * k / starts
        x = np.cos(a) * ex + np.sin(a) * np.cross(n, ex)
        R = np.column_stack([x, np.cross(n, x), n])
        t = np.mean(seen, axis=0) - R @ np.mean(drawing, axis=0)
        out.append(make_transform(R, t - (n @ t - d) * n))
    return out


def find_part(drawing, seen, plane, starts: int = 8, limit: float = 0.003):
    """The best pose of the drawing after 25 rounds of "plane" from every guess, or None if even that one
    misses by more than `limit` metres."""
    N = normals(drawing)
    poses = [settle(drawing, seen, T, 25, "plane", N) for T in guesses(drawing, seen, plane, starts)]
    best = min(poses, key=lambda T: miss(drawing, seen, T))
    return best if miss(drawing, seen, best) <= limit else None
