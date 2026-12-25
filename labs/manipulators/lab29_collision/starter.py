"""Lab 29: collision checks for an arm made of capsules, and moves checked without gaps.

Toolbox: fk_dh_frames (lab 06). The scene (radii, posts, table) is in toolbox/scene.py.
"""

from __future__ import annotations

import numpy as np

from labs.manipulators.toolbox import fk_dh_frames  # noqa: F401


def closest_on_segments(p1, q1, p2, q2):
    """(c1, c2): the closest points of the segments p1-q1 and p2-q2 (either may be a point)."""
    # TODO: README step 1
    raise NotImplementedError("closest on segments")


def capsule_distance(cap1, cap2) -> float:
    """Signed gap between two capsules (a, b, r): negative when they overlap."""
    # TODO: README step 2
    raise NotImplementedError("capsule distance")


def arm_capsules(dh, q, radii) -> list:
    """One capsule per link: (origin of DH frame i-1, origin of frame i, radii[i])."""
    # TODO: README step 3
    raise NotImplementedError("arm capsules")


def clearance(dh, q, radii, obstacles, table_z: float, pairs) -> float:
    """Smallest gap over: every link and obstacle; links 2.. and the table; the given
    pairs of links (0-based)."""
    # TODO: README step 3
    raise NotImplementedError("clearance")


def reach_bounds(dh) -> np.ndarray:
    """r[i]: no point of the arm is ever farther than this from the axis of joint i+1."""
    # TODO: README step 5
    raise NotImplementedError("reach bounds")


def motion_bound(dq, reach) -> float:
    """No point of the arm moves farther than this when the joints change by dq."""
    # TODO: README step 5
    raise NotImplementedError("motion bound")


def edge_free_sampled(q1, q2, gap, step: float) -> bool:
    """gap(q) > 0 at evenly spaced points, ends included, with no joint moving more than step between them."""
    # TODO: README step 4
    raise NotImplementedError("edge free sampled")


def edge_free_certified(q1, q2, gap, reach, min_move: float = 1e-3) -> bool:
    """True only if the whole straight move is free. At the middle, the gap must be larger than the arm
    can move on the way to either end. If not, check each half. Give up (False) once a piece moves the
    arm less than min_move metres."""
    # TODO: README step 6
    raise NotImplementedError("edge free certified")
