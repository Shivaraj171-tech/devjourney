"""Lab 41: seven joints for six numbers, and what to do with the one to spare.

Toolbox: orientation_error (lab 24). J is the 6 x 7 geometric Jacobian [Jv; Jw], V = [v; w] is the hand's velocity.
The arm is ARM7_DH in toolbox.robots.
"""

from __future__ import annotations

import numpy as np

from labs.manipulators.toolbox import orientation_error  # noqa: F401


def least(J, V) -> np.ndarray:
    """The joint speeds that give the hand V = [v; w] with the smallest sum of squares: J^T (J J^T)^-1 V."""
    # TODO: README step 1
    raise NotImplementedError("least")


def self_motion(J) -> np.ndarray:
    """(n,) joint speeds of length 1 that don't move the hand. J has one column more than rows."""
    # TODO: README step 2
    raise NotImplementedError("self motion")


def with_wish(J, V, wish) -> np.ndarray:
    """The hand gets V, and what is left over follows `wish`, seven joint speeds, as far as that goes."""
    # TODO: README step 3
    raise NotImplementedError("with wish")


def least_weighted(J, V, costs) -> np.ndarray:
    """The hand gets V with the smallest sum of costs[i] * speed[i]^2."""
    # TODO: README step 4
    raise NotImplementedError("least weighted")


def to_middle(q, q_min, q_max, pull: float) -> np.ndarray:
    """A wish: every joint towards the middle of its range, `pull` times the way per second."""
    # TODO: README step 5
    raise NotImplementedError("to middle")


def two_tasks(J, V, J2, v2, damping: float = 1e-3) -> np.ndarray:
    """The hand gets V exactly. A second task J2 qd = v2, J2 of shape (m, n), gets what is still possible.

    With qd1 = least(J, V) and N = 1 - J^+ J, solve (J2 N) z = v2 - J2 qd1 with the damped inverse
    A^T (A A^T + damping^2)^-1, and return qd1 + N z."""
    # TODO: README step 6
    raise NotImplementedError("two tasks")


def follow(sim, plan, seconds: float, dt: float, speeds, pull: float = 5.0):
    """Drive an arm (toolbox.sim) along plan(t) -> (T_desired, V_desired). Every dt: V = V_desired + pull * e with
    e = [p_desired - p; orientation_error(R, R_desired)], and then sim.step(speeds(J, V, q), dt).

    Returns (joint angles before the first and after every step (N + 1, n), the largest position error of the
    hand [m], measured after each step against the plan at that time)."""
    # TODO: README step 7
    raise NotImplementedError("follow")
