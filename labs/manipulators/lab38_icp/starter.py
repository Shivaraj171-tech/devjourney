"""Lab 38: lay a drawing over the points of a part, in three dimensions.

Toolbox: make_transform, transform_points (lab 05), exp_se3 (lab 07). A drawing is (M, 3) points all over the
part, in the part's own frame. Its pose T is T_base_part. A plane is (n, d) as in lab 37.
"""

from __future__ import annotations

import numpy as np

from labs.manipulators.toolbox import exp_se3, make_transform, transform_points  # noqa: F401


def rigid_fit(P, Q) -> np.ndarray:
    """The transform T that brings P[i] as close as possible to Q[i], all together (least squares)."""
    # TODO: README step 1
    raise NotImplementedError("rigid fit")


def nearest(A, B):
    """(index, distance): for each point of A the nearest point of B."""
    # TODO: README step 2
    raise NotImplementedError("nearest")


def normals(points, k: int = 9) -> np.ndarray:
    """(N, 3) unit normals: for each point the direction in which its k nearest points (itself included) spread
    least. The sign is open."""
    # TODO: README step 3
    raise NotImplementedError("normals")


def slide_step(P, Q, N) -> np.ndarray:
    """The small motion exp([V]) that makes the distances of the points P from the planes through Q with normals
    N smallest: solve n . (p + w x p + v - q) = 0 for V = (w, v) in least squares."""
    # TODO: README step 3
    raise NotImplementedError("slide step")


def settle(drawing, seen, T, rounds: int, way: str = "point", N=None) -> np.ndarray:
    """ICP: from a rough pose T of the drawing, `rounds` times: bring the seen points into the drawing's frame,
    give each its nearest point of the drawing, and move. way "point" uses rigid_fit, "plane" uses slide_step
    with the drawing's normals N. Returns the pose of the drawing."""
    # TODO: README step 4
    raise NotImplementedError("settle")


def miss(drawing, seen, T) -> float:
    """Root mean square distance from the seen points to the drawing laid at T [m]."""
    # TODO: README step 5
    raise NotImplementedError("miss")


def guesses(drawing, seen, plane, starts: int) -> list:
    """`starts` upright poses, turned evenly all around about the table's normal. Each stands on the table with
    the middle of the drawing over the middle of the seen points."""
    # TODO: README step 5
    raise NotImplementedError("guesses")


def find_part(drawing, seen, plane, starts: int = 8, limit: float = 0.003):
    """The best pose of the drawing after 25 rounds of "plane" from every guess, or None if even that one
    misses by more than `limit` metres."""
    # TODO: README step 5
    raise NotImplementedError("find part")
