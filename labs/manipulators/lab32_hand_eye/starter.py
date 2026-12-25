"""Lab 32: hand-eye calibration (A X = X B) and image-based visual servoing.

Toolbox: project_to_so3, skew (lab 01), log_so3 (lab 03), make_transform, transform_inverse (lab 05).
"""

from __future__ import annotations

import numpy as np

from labs.manipulators.toolbox import (  # noqa: F401
    log_so3, make_transform, project_to_so3, skew, transform_inverse,
)


def relative_motions(T_base_hand, T_cam_board):
    """(As, Bs) between every pair of stops i < j: A = how the hand moved, seen from the hand, and
    B = how the camera moved, seen from the camera. The board doesn't move, so A X = X B."""
    # TODO: README step 1
    raise NotImplementedError("relative motions")


def hand_eye_rotation(As, Bs) -> np.ndarray:
    """R_X that best turns the rotation vectors of the Bs into those of the As: log R_A = R_X log R_B."""
    # TODO: README step 2
    raise NotImplementedError("hand eye rotation")


def hand_eye(As, Bs) -> np.ndarray:
    """T_hand_cam: the rotation first, then t from (R_A - I) t = R_X t_B - t_A in least squares."""
    # TODO: README step 3
    raise NotImplementedError("hand eye")


def board_spread(T_base_hand, X, T_cam_board) -> float:
    """The board stands still, so every stop should put it at the same place in the base frame.
    Returns the largest distance of its origin from the mean [m]."""
    # TODO: README step 4
    raise NotImplementedError("board spread")


def image_points(T_cam_base, points) -> np.ndarray:
    """(N, 3) (x, y, Z): image coordinates at focal length 1, and the depth, of points in the base frame."""
    # TODO: README step 5
    raise NotImplementedError("image points")


def interaction_matrix(xyZ) -> np.ndarray:
    """(2N, 6): d(x1, y1, x2, y2, ...)/dt = L [v; w], the camera's velocity in its own axes."""
    # TODO: README step 5
    raise NotImplementedError("interaction matrix")


def servo_velocity(xyZ, wanted_xy, gain: float) -> np.ndarray:
    """[v; w] of the camera that makes the image error shrink like exp(-gain t)."""
    # TODO: README step 6
    raise NotImplementedError("servo velocity")


def hand_velocity(V_cam, T_base_hand, X) -> np.ndarray:
    """The camera's [v; w] in camera axes -> the hand's [v; w] in base axes, ready for lab 09's
    [Jv; Jw]. Both sit on one rigid body: v_hand = v_cam - w x (p_cam - p_hand)."""
    # TODO: README step 7
    raise NotImplementedError("hand velocity")


def servo(sim, camera, X, wanted_xy, gain: float = 2.0, dt: float = 0.02, duration: float = 4.0) -> np.ndarray:
    """Look, compute, move, every dt. camera(T_base_hand) returns the (x, y, Z) it sees. X is where we
    believe the camera sits on the hand. Returns the image error norm before each move."""
    # TODO: README step 8
    raise NotImplementedError("servo")
