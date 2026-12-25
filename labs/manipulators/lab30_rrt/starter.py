"""Lab 30: RRT-Connect in six dimensions, shortcuts, and a timed path.

Toolbox: quintic_scaling (lab 16). edge_ok(p, q) is a function that says whether the straight move is free.
A tree is {"q": [joint vectors], "parent": [index of the node it grew from, None for the root]}.
"""

from __future__ import annotations

import numpy as np

from labs.manipulators.toolbox import quintic_scaling  # noqa: F401


def steer(q_from, q_to, step: float) -> np.ndarray:
    """q_to if it is within step (Euclidean, radians), else the point step along the way to it."""
    # TODO: README step 1
    raise NotImplementedError("steer")


def nearest(nodes, q) -> int:
    """Index of the node closest to q."""
    # TODO: README step 1
    raise NotImplementedError("nearest")


def extend(tree, q, step: float, edge_ok):
    """Grow tree = {"q": [...], "parent": [...]} one step from its nearest node towards q.
    Returns the new node's index, or None if that short move isn't free."""
    # TODO: README step 2
    raise NotImplementedError("extend")


def branch(tree, i) -> list:
    """The nodes from the root to node i."""
    # TODO: README step 2
    raise NotImplementedError("branch")


def rrt_connect(q_start, q_goal, edge_ok, q_min, q_max, rng, step: float = 0.4, max_iters: int = 4000):
    """Two trees, one from each end. Each round: extend one towards a random point, then extend the
    other again and again towards that new node until it gets there or is blocked; then swap them.
    Returns (path from start to goal or None, number of nodes)."""
    # TODO: README step 3
    raise NotImplementedError("rrt connect")


def path_length(path) -> float:
    """Sum of the straight pieces [rad]."""
    return float(sum(np.linalg.norm(np.subtract(q, p)) for p, q in zip(path, path[1:])))


def shortcut(path, edge_ok, rng, iters: int = 150) -> list:
    """Pick two random points on the path (also inside a segment). If the straight move between them
    is free, it replaces everything in between."""
    # TODO: README step 4
    raise NotImplementedError("shortcut")


def time_path(path, qd_max, qdd_max, dt: float = 0.01) -> np.ndarray:
    """Samples every dt. Each segment is a quintic from rest to rest that takes the shortest time (rounded
    up to a whole number of dt) with every joint within qd_max and qdd_max: a quintic peaks at
    1.875 D / T and at 10 / sqrt(3) D / T^2."""
    # TODO: README step 5
    raise NotImplementedError("time path")


def execute(model, Q, dt: float, settle: float = 0.5):
    """Send the samples to the MuJoCo arm's position servos, one every dt, then hold the last one.
    Returns (measured joint angles after every dt (N, n), smallest clearance MuJoCo saw)."""
    # TODO: README step 6
    raise NotImplementedError("execute")
