"""Lab 41 reference solution: seven joints for six numbers, and what to do with the one to spare."""

from __future__ import annotations

import numpy as np

from labs.manipulators.lab24_task_space.solution import orientation_error


def least(J, V) -> np.ndarray:
    """The joint speeds that give the hand V = [v; w] with the smallest sum of squares: J^T (J J^T)^-1 V."""
    J = np.asarray(J, dtype=float)
    return J.T @ np.linalg.solve(J @ J.T, V)


def self_motion(J) -> np.ndarray:
    """(n,) joint speeds of length 1 that don't move the hand. J has one column more than rows."""
    return np.linalg.svd(np.asarray(J, dtype=float))[2][-1]


def with_wish(J, V, wish) -> np.ndarray:
    """The hand gets V, and what is left over follows `wish`, seven joint speeds, as far as that goes."""
    return least(J, V) + wish - least(J, np.asarray(J) @ wish)


def least_weighted(J, V, costs) -> np.ndarray:
    """The hand gets V with the smallest sum of costs[i] * speed[i]^2."""
    J = np.asarray(J, dtype=float)
    cheap = J.T / np.asarray(costs, dtype=float)[:, None]          # C^-1 J^T
    return cheap @ np.linalg.solve(J @ cheap, V)


def to_middle(q, q_min, q_max, pull: float) -> np.ndarray:
    """A wish: every joint towards the middle of its range, `pull` times the way per second."""
    return pull * ((np.asarray(q_min) + np.asarray(q_max)) / 2 - q)


def two_tasks(J, V, J2, v2, damping: float = 1e-3) -> np.ndarray:
    """The hand gets V exactly. A second task J2 qd = v2, J2 of shape (m, n), gets what is still possible.

    With qd1 = least(J, V) and N = 1 - J^+ J, solve (J2 N) z = v2 - J2 qd1 with the damped inverse
    A^T (A A^T + damping^2)^-1, and return qd1 + N z."""
    J, J2 = np.asarray(J, dtype=float), np.atleast_2d(np.asarray(J2, dtype=float))
    first = least(J, V)
    N = np.eye(J.shape[1]) - J.T @ np.linalg.solve(J @ J.T, J)
    A = J2 @ N
    rest = np.atleast_1d(v2) - J2 @ first
    return first + N @ A.T @ np.linalg.solve(A @ A.T + damping**2 * np.eye(len(A)), rest)


def follow(sim, plan, seconds: float, dt: float, speeds, pull: float = 5.0):
    """Drive an arm (toolbox.sim) along plan(t) -> (T_desired, V_desired). Every dt: V = V_desired + pull * e with
    e = [p_desired - p; orientation_error(R, R_desired)], and then sim.step(speeds(J, V, q), dt).

    Returns (joint angles before the first and after every step (N + 1, n), the largest position error of the
    hand [m], measured after each step against the plan at that time)."""
    Q, worst = [sim.q], 0.0
    for k in range(int(round(seconds / dt))):
        T_d, V_d = plan(k * dt)
        T = sim.ee_pose()
        V = V_d + pull * np.concatenate([T_d[:3, 3] - T[:3, 3], orientation_error(T[:3, :3], T_d[:3, :3])])
        sim.step(speeds(sim.jacobian(), V, sim.q), dt)
        Q.append(sim.q)
        worst = max(worst, float(np.linalg.norm(sim.ee_pose()[:3, 3] - plan((k + 1) * dt)[0][:3, 3])))
    return np.array(Q), worst
