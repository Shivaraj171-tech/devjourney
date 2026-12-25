"""Lab 34 reference solution: check a trajectory, slow it down, send it, and know when to stop."""

from __future__ import annotations

import numpy as np

# A trajectory: {"names": [...], "t": (N,) seconds from the start, "q": (N, n), "qd": (N, n)}.


def reorder(traj: dict, names) -> dict:
    """The same trajectory with its columns in the order of names."""
    cols = [list(traj["names"]).index(n) for n in names]
    return {"names": list(names), "t": np.array(traj["t"], dtype=float),
            "q": np.array(traj["q"], dtype=float)[:, cols], "qd": np.array(traj["qd"], dtype=float)[:, cols]}


def sample(traj: dict, t: float):
    """(q, qd) at time t: between two points the cubic that has their angles and speeds. Before the first
    point it is the first angle at rest, after the last one the last angle at rest."""
    ts, Q, V = traj["t"], traj["q"], traj["qd"]
    if t <= ts[0]:
        return Q[0].copy(), np.zeros(Q.shape[1])
    if t >= ts[-1]:
        return Q[-1].copy(), np.zeros(Q.shape[1])
    i = int(np.searchsorted(ts, t, side="right")) - 1
    h = ts[i + 1] - ts[i]
    s = (t - ts[i]) / h
    d = Q[i + 1] - Q[i]
    b = 3 * d - h * (2 * V[i] + V[i + 1])
    c = -2 * d + h * (V[i] + V[i + 1])
    q = Q[i] + s * (h * V[i] + s * (b + s * c))
    return q, V[i] + s * (2 * b + 3 * s * c) / h


def peak_speeds(traj: dict) -> np.ndarray:
    """(n,) the highest |speed| of each joint anywhere on the trajectory. On each piece the speed is a
    parabola, so look at both ends and at its top, if that lies inside."""
    ts, Q, V = traj["t"], traj["q"], traj["qd"]
    peak = np.max(np.abs(V), axis=0)
    for i in range(len(ts) - 1):
        h, d = ts[i + 1] - ts[i], Q[i + 1] - Q[i]
        b = 3 * d - h * (2 * V[i] + V[i + 1])
        c = -2 * d + h * (V[i] + V[i + 1])
        for j in np.flatnonzero(np.abs(c) > 1e-12):
            s = -b[j] / (3 * c[j])
            if 0 < s < 1:
                peak[j] = max(peak[j], abs(V[i][j] + s * (2 * b[j] + 3 * s * c[j]) / h))
    return peak


def problems(traj: dict, q_now, q_min, q_max, qd_max, start_tol: float = 0.05) -> list:
    """Every reason not to send it (columns in the arm's order). Any of, in this order:
    "times" (the first is below 0, or they don't always increase), "start" (the first point is more than
    start_tol from q_now on some joint), "position" (a point outside the limits), "speed" (peak_speeds
    above qd_max). With bad times, return ["times"] alone, because speeds mean nothing then."""
    ts, Q = traj["t"], traj["q"]
    if ts[0] < 0 or np.any(np.diff(ts) <= 0):
        return ["times"]
    out = []
    if np.max(np.abs(Q[0] - q_now)) > start_tol:
        out.append("start")
    if np.any(Q < q_min) or np.any(Q > q_max):
        out.append("position")
    if np.any(peak_speeds(traj) > np.asarray(qd_max) * (1 + 1e-9)):
        out.append("speed")
    return out


def slow_down(traj: dict, factor: float) -> dict:
    """The same path in factor times the time: times up, speeds down."""
    return {**traj, "t": traj["t"] * factor, "qd": traj["qd"] / factor}


def slow_enough(traj: dict, qd_max, share: float = 1.0) -> dict:
    """Slowed down just enough that no joint is ever faster than share * qd_max. Never speeds it up."""
    return slow_down(traj, max(1.0, float(np.max(peak_speeds(traj) / (share * np.asarray(qd_max))))))


def follow(driver, traj: dict, dt: float = 0.01, path_tol: float = 0.12, goal_tol: float = 0.01,
           goal_time: float = 1.0, max_age: float = 0.1) -> dict:
    """Send the trajectory and watch the arm. Every dt: read the state and stop if something is wrong,
    otherwise command sample(traj, t) and step. Stopping means: command the last angles we measured.

    Returns {"status", "t" (seconds since the start), "q" (last measured angles, in traj's order)}:
      "stale"           the state is older than max_age
      "path_tolerance"  a joint is more than path_tol from what we last commanded
      "succeeded"       after the end, every joint is within goal_tol of the last point
      "goal_tolerance"  still not there goal_time after the end
    If more than one fits, the first in this list counts.
    """
    names, start = traj["names"], driver.now
    commanded = None
    while True:
        t = driver.now - start
        state = driver.joint_state()
        by_name = dict(zip(state["name"], state["position"]))
        q = np.array([by_name[n] for n in names])
        status = None
        if driver.now - state["stamp"] > max_age:
            status = "stale"
        elif commanded is not None and np.max(np.abs(q - commanded)) > path_tol:
            status = "path_tolerance"
        elif t >= traj["t"][-1]:
            if np.max(np.abs(q - traj["q"][-1])) <= goal_tol:
                status = "succeeded"
            elif t > traj["t"][-1] + goal_time:
                status = "goal_tolerance"
        if status:
            if status != "succeeded":
                driver.command(dict(zip(names, q)))
            return {"status": status, "t": t, "q": q}
        commanded = sample(traj, t)[0]
        driver.command(dict(zip(names, commanded)))
        driver.step(dt)
