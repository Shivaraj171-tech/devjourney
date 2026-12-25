"""Lab 34: check a trajectory, slow it down, send it, and know when to stop.

A trajectory is {"names": [...], "t": (N,) seconds from the start, "q": (N, n), "qd": (N, n)}.
The driver is toolbox.urdf.PretendDriver: now, joint_state(), command({name: angle}), step(dt).
"""

from __future__ import annotations

import numpy as np


def reorder(traj: dict, names) -> dict:
    """The same trajectory with its columns in the order of names."""
    # TODO: README step 1
    raise NotImplementedError("reorder")


def sample(traj: dict, t: float):
    """(q, qd) at time t: between two points the cubic that has their angles and speeds. Before the first
    point it is the first angle at rest, after the last one the last angle at rest."""
    # TODO: README step 2
    raise NotImplementedError("sample")


def peak_speeds(traj: dict) -> np.ndarray:
    """(n,) the highest |speed| of each joint anywhere on the trajectory. On each piece the speed is a
    parabola, so look at both ends and at its top, if that lies inside."""
    # TODO: README step 3
    raise NotImplementedError("peak speeds")


def problems(traj: dict, q_now, q_min, q_max, qd_max, start_tol: float = 0.05) -> list:
    """Every reason not to send it (columns in the arm's order). Any of, in this order:
    "times" (the first is below 0, or they don't always increase), "start" (the first point is more than
    start_tol from q_now on some joint), "position" (a point outside the limits), "speed" (peak_speeds
    above qd_max). With bad times, return ["times"] alone, because speeds mean nothing then."""
    # TODO: README step 4
    raise NotImplementedError("problems")


def slow_down(traj: dict, factor: float) -> dict:
    """The same path in factor times the time: times up, speeds down."""
    # TODO: README step 5
    raise NotImplementedError("slow down")


def slow_enough(traj: dict, qd_max, share: float = 1.0) -> dict:
    """Slowed down just enough that no joint is ever faster than share * qd_max. Never speeds it up."""
    # TODO: README step 5
    raise NotImplementedError("slow enough")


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
    # TODO: README step 6
    raise NotImplementedError("follow")
