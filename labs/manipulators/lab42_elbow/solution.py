"""Lab 42 reference solution: the elbow's circle, all joint angles for a pose and an elbow angle, and a way past a post."""

from __future__ import annotations

import numpy as np

from labs.manipulators.lab01_rotations.solution import rot_y, rot_z
from labs.manipulators.toolbox.robots import ARM7_FORE, ARM7_HAND, ARM7_SHOULDER, ARM7_UPPER

SHOULDER = np.array([0.0, 0.0, ARM7_SHOULDER])


def wrist_point(T) -> np.ndarray:
    """Where the three wrist axes meet when the hand is at T: ARM7_HAND back along the hand's z axis."""
    return T[:3, 3] - ARM7_HAND * T[:3, 2]


def elbow_circle(W):
    """(centre, radius, up, side) of the circle on which the elbow can be when the wrist is at W. up and side are
    perpendicular unit vectors in its plane: up is as near to the base's z axis as possible, and
    side = axis x up, with axis = the direction from shoulder to wrist. ValueError if W is out of reach."""
    way = np.asarray(W, dtype=float) - SHOULDER
    L = np.linalg.norm(way)
    if L > ARM7_UPPER + ARM7_FORE or L < abs(ARM7_UPPER - ARM7_FORE):
        raise ValueError("the wrist can't get there")
    axis = way / L
    along = (L**2 + ARM7_UPPER**2 - ARM7_FORE**2) / (2 * L)
    up = np.array([0.0, 0.0, 1.0]) - axis[2] * axis
    up /= np.linalg.norm(up)
    return SHOULDER + along * axis, float(np.sqrt(max(0.0, ARM7_UPPER**2 - along**2))), up, np.cross(axis, up)


def elbow_point(W, psi: float) -> np.ndarray:
    """The elbow at the angle psi on its circle: 0 is up, and a positive psi turns it towards side."""
    centre, radius, up, side = elbow_circle(W)
    return centre + radius * (np.cos(psi) * up + np.sin(psi) * side)


def elbow_angle(E, W) -> float:
    """psi in (-pi, pi] of an elbow at E, for a wrist at W."""
    centre, _, up, side = elbow_circle(W)
    return float(np.arctan2((E - centre) @ side, (E - centre) @ up))


def aim(v, sign: int):
    """(a, b) with Rz(a) Ry(b) z = v for a unit vector v, where b has the given sign (+1 or -1)."""
    return float(np.arctan2(sign * v[1], sign * v[0])), float(sign * np.arccos(np.clip(v[2], -1, 1)))


def ik7(T, psi: float) -> list:
    """All 8 joint vectors that bring the hand to T with the elbow at psi: two signs each for q2, q4 and q6,
    in the order (+,+,+), (+,+,-), (+,-,+), ..., (-,-,-)."""
    W = wrist_point(T)
    E = elbow_point(W, psi)
    out = []
    for s2 in (1, -1):
        q1, q2 = aim((E - SHOULDER) / ARM7_UPPER, s2)
        R2 = rot_z(q1) @ rot_y(q2)
        for s4 in (1, -1):
            q3, q4 = aim(R2.T @ (W - E) / ARM7_FORE, s4)
            R4 = R2 @ rot_z(q3) @ rot_y(q4)
            for s6 in (1, -1):
                R = R4.T @ T[:3, :3]
                q5, q6 = aim(R[:, 2], s6)
                last = (rot_z(q5) @ rot_y(q6)).T @ R
                out.append(np.array([q1, q2, q3, q4, q5, q6, np.arctan2(last[1, 0], last[0, 0])]))
    return out


def joint_path(poses, psis, branch: int) -> np.ndarray:
    """(N, 7): solution number `branch` of ik7 for each pose and its own psi, with no jumps of 2 pi in time
    (np.unwrap along the path)."""
    return np.unwrap(np.array([ik7(T, psi)[branch] for T, psi in zip(poses, psis)]), axis=0)


def elbow_map(poses, psis, branch: int, ok) -> np.ndarray:
    """(len(poses), len(psis)) of bool: ok(q) for the joint vector number `branch` of ik7 at each pose and psi."""
    return np.array([[bool(ok(ik7(T, psi)[branch])) for psi in psis] for T in poses])


def plan_elbow(free, start: int, most: int = 2):
    """One column for each row of `free`, only where it is True. The first is `start`, because the arm already
    stands like that. From one row to the next the column changes by at most `most`, and the columns are a
    circle, so the last is next to the first. Of all such ways the one with the smallest sum of squared column
    steps. Returns a list of column numbers, or None if there is no way."""
    free = np.asarray(free, dtype=bool)
    rows, cols = free.shape
    if not free[0, start]:
        return None
    cost = np.full(cols, np.inf)
    cost[start] = 0.0
    came = []
    for r in range(1, rows):
        options = np.array([np.roll(cost, s) + s**2 for s in range(-most, most + 1)])
        best = np.argmin(options, axis=0)
        came.append((np.arange(cols) - (best - most)) % cols)
        cost = np.where(free[r], options[best, np.arange(cols)], np.inf)
    if not np.isfinite(cost.min()):
        return None
    way = [int(np.argmin(cost))]
    for back in reversed(came):
        way.append(int(back[way[-1]]))
    return way[::-1]
