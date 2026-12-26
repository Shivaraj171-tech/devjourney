"""Lab 42: the elbow's circle, all joint angles for a pose and an elbow angle, and a way past a pipe.

Toolbox: rot_y, rot_z (lab 01). The arm's rotation is Rz(q1) Ry(q2) Rz(q3) Ry(q4) Rz(q5) Ry(q6) Rz(q7).
"""

from __future__ import annotations

import numpy as np

from labs.manipulators.toolbox import rot_y, rot_z  # noqa: F401
from labs.manipulators.toolbox.robots import ARM7_FORE, ARM7_HAND, ARM7_SHOULDER, ARM7_UPPER
SHOULDER = np.array([0.0, 0.0, ARM7_SHOULDER])


def wrist_point(T) -> np.ndarray:
    """Where the three wrist axes meet when the hand is at T: ARM7_HAND back along the hand's z axis."""
    # TODO: README step 1
    raise NotImplementedError("wrist point")


def elbow_circle(W):
    """(centre, radius, up, side) of the circle on which the elbow can be when the wrist is at W. up and side are
    perpendicular unit vectors in its plane: up is as near to the base's z axis as possible, and
    side = axis x up, with axis = the direction from shoulder to wrist. ValueError if W is out of reach."""
    # TODO: README step 2
    raise NotImplementedError("elbow circle")


def elbow_point(W, psi: float) -> np.ndarray:
    """The elbow at the angle psi on its circle: 0 is up, and a positive psi turns it towards side."""
    # TODO: README step 3
    raise NotImplementedError("elbow point")


def elbow_angle(E, W) -> float:
    """psi in (-pi, pi] of an elbow at E, for a wrist at W."""
    # TODO: README step 3
    raise NotImplementedError("elbow angle")


def aim(v, sign: int):
    """(a, b) with Rz(a) Ry(b) z = v for a unit vector v, where b has the given sign (+1 or -1)."""
    # TODO: README step 4
    raise NotImplementedError("aim")


def ik7(T, psi: float) -> list:
    """All 8 joint vectors that bring the hand to T with the elbow at psi: two signs each for q2, q4 and q6,
    in the order (+,+,+), (+,+,-), (+,-,+), ..., (-,-,-)."""
    # TODO: README step 5
    raise NotImplementedError("ik7")


def joint_path(poses, psis, branch: int) -> np.ndarray:
    """(N, 7): solution number `branch` of ik7 for each pose and its own psi, with no jumps of 2 pi in time
    (np.unwrap along the path)."""
    # TODO: README step 6
    raise NotImplementedError("joint path")


def elbow_map(poses, psis, branch: int, ok) -> np.ndarray:
    """(len(poses), len(psis)) of bool: ok(q) for the joint vector number `branch` of ik7 at each pose and psi."""
    # TODO: README step 7
    raise NotImplementedError("elbow map")


def plan_elbow(free, start: int, most: int = 2):
    """One column for each row of `free`, only where it is True. The first is `start`, because the arm already
    stands like that. From one row to the next the column changes by at most `most`, and the columns are a
    circle, so the last is next to the first. Of all such ways the one with the smallest sum of squared column
    steps. Returns a list of column numbers, or None if there is no way."""
    # TODO: README step 8
    raise NotImplementedError("plan elbow")
