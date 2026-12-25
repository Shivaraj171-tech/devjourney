"""Lab 31: pinhole camera with radial distortion, and Zhang's calibration.

Toolbox: project_to_so3 (lab 01), exp_so3, log_so3 (lab 03), make_transform (lab 05).
"""

from __future__ import annotations

import numpy as np

from labs.manipulators.toolbox import exp_so3, log_so3, make_transform, project_to_so3  # noqa: F401


def camera_matrix(fx, fy, cx, cy) -> np.ndarray:
    return np.array([[fx, 0.0, cx], [0.0, fy, cy], [0.0, 0.0, 1.0]])


def distort(xy, k1: float, k2: float) -> np.ndarray:
    """(N, 2) ideal image points at depth 1 -> where the lens puts them: times 1 + k1 r^2 + k2 r^4."""
    # TODO: README step 2
    raise NotImplementedError("distort")


def undistort(xy_d, k1: float, k2: float, iters: int = 50) -> np.ndarray:
    """The inverse of distort: start at xy_d and repeat xy = xy_d / (1 + k1 r^2 + k2 r^4)."""
    # TODO: README step 2
    raise NotImplementedError("undistort")


def project(K, dist, T_cam_board, points) -> np.ndarray:
    """(N, 3) points in the board frame -> (N, 2) pixels. dist = (k1, k2)."""
    # TODO: README step 1
    raise NotImplementedError("project")


def back_project(K, dist, pixels, depth) -> np.ndarray:
    """(N, 2) pixels and their depths Z (N,) -> (N, 3) points in the camera frame."""
    # TODO: README step 3
    raise NotImplementedError("back project")


def _normaliser(p):
    """Similarity that moves points to mean 0 and mean distance sqrt(2)."""
    c = p.mean(axis=0)
    s = np.sqrt(2) / np.mean(np.linalg.norm(p - c, axis=1))
    return np.array([[s, 0, -s * c[0]], [0, s, -s * c[1]], [0, 0, 1.0]])


def homography(board_xy, pixels) -> np.ndarray:
    """3x3 H, last entry 1, with (u, v, 1) ~ H (X, Y, 1), from 4 or more points (least squares)."""
    # TODO: README step 4
    raise NotImplementedError("homography")


def intrinsics_from_homographies(Hs) -> np.ndarray:
    """K without skew. Two columns of each H are images of perpendicular unit vectors, so with
    B = K^-T K^-1: h1' B h2 = 0 and h1' B h1 = h2' B h2. Solve for (B11, B22, B13, B23, B33)."""
    # TODO: README step 5
    raise NotImplementedError("intrinsics from homographies")


def pose_from_homography(K, H) -> np.ndarray:
    """T_cam_board, with the board in front of the camera."""
    # TODO: README step 6
    raise NotImplementedError("pose from homography")


def rms_error(K, dist, poses, board, images) -> float:
    """Root mean square distance in pixels between the images and what the camera model predicts."""
    # TODO: README step 7
    raise NotImplementedError("rms error")


def calibrate(board, images, iters: int = 15):
    """(K, (k1, k2), poses) from a flat board (N, 3) with z = 0 and its (N, 2) pixels in 3+ views.
    Homographies give a first guess without distortion. Gauss-Newton then changes everything at once
    (fx, fy, cx, cy, k1, k2 and six numbers per view) to make the pixel errors smallest."""
    # TODO: README step 7
    raise NotImplementedError("calibrate")
