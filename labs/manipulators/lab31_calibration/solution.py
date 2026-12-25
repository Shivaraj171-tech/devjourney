"""Lab 31 reference solution: pinhole camera with radial distortion, and Zhang's calibration."""

from __future__ import annotations

import numpy as np

from labs.manipulators.lab01_rotations.solution import project_to_so3
from labs.manipulators.lab03_axis_angle.solution import exp_so3, log_so3
from labs.manipulators.lab05_transforms.solution import make_transform


def camera_matrix(fx, fy, cx, cy) -> np.ndarray:
    return np.array([[fx, 0.0, cx], [0.0, fy, cy], [0.0, 0.0, 1.0]])


def distort(xy, k1: float, k2: float) -> np.ndarray:
    """(N, 2) ideal image points at depth 1 -> where the lens puts them: times 1 + k1 r^2 + k2 r^4."""
    xy = np.asarray(xy, dtype=float)
    r2 = np.sum(xy**2, axis=1, keepdims=True)
    return xy * (1 + k1 * r2 + k2 * r2**2)


def undistort(xy_d, k1: float, k2: float, iters: int = 50) -> np.ndarray:
    """The inverse of distort: start at xy_d and repeat xy = xy_d / (1 + k1 r^2 + k2 r^4)."""
    xy_d = np.asarray(xy_d, dtype=float)
    xy = xy_d.copy()
    for _ in range(iters):
        r2 = np.sum(xy**2, axis=1, keepdims=True)
        xy = xy_d / (1 + k1 * r2 + k2 * r2**2)
    return xy


def project(K, dist, T_cam_board, points) -> np.ndarray:
    """(N, 3) points in the board frame -> (N, 2) pixels. dist = (k1, k2)."""
    T = np.asarray(T_cam_board, dtype=float)
    P = np.asarray(points, dtype=float) @ T[:3, :3].T + T[:3, 3]
    xy = distort(P[:, :2] / P[:, 2:], *dist)
    return xy @ np.asarray(K)[:2, :2].T + np.asarray(K)[:2, 2]


def back_project(K, dist, pixels, depth) -> np.ndarray:
    """(N, 2) pixels and their depths Z (N,) -> (N, 3) points in the camera frame."""
    xy = undistort((np.asarray(pixels, dtype=float) - K[:2, 2]) @ np.linalg.inv(K[:2, :2]).T, *dist)
    return np.column_stack([xy, np.ones(len(xy))]) * np.reshape(depth, (-1, 1))


def _normaliser(p):
    """Similarity that moves points to mean 0 and mean distance sqrt(2)."""
    c = p.mean(axis=0)
    s = np.sqrt(2) / np.mean(np.linalg.norm(p - c, axis=1))
    return np.array([[s, 0, -s * c[0]], [0, s, -s * c[1]], [0, 0, 1.0]])


def homography(board_xy, pixels) -> np.ndarray:
    """3x3 H, last entry 1, with (u, v, 1) ~ H (X, Y, 1), from 4 or more points (least squares)."""
    a, b = np.asarray(board_xy, dtype=float), np.asarray(pixels, dtype=float)
    Ta, Tb = _normaliser(a), _normaliser(b)
    a, b = a @ Ta[:2, :2].T + Ta[:2, 2], b @ Tb[:2, :2].T + Tb[:2, 2]
    rows = []
    for (X, Y), (u, v) in zip(a, b):
        rows.append([X, Y, 1, 0, 0, 0, -u * X, -u * Y, -u])
        rows.append([0, 0, 0, X, Y, 1, -v * X, -v * Y, -v])
    H = np.linalg.svd(np.array(rows))[2][-1].reshape(3, 3)
    H = np.linalg.inv(Tb) @ H @ Ta
    return H / H[2, 2]


def intrinsics_from_homographies(Hs) -> np.ndarray:
    """K without skew. Two columns of each H are images of perpendicular unit vectors, so with
    B = K^-T K^-1: h1' B h2 = 0 and h1' B h1 = h2' B h2. Solve for (B11, B22, B13, B23, B33)."""
    S = np.diag([1e-3, 1e-3, 1.0])  # work in kilopixels, so that all unknowns have a similar size

    def row(a, b):
        return [a[0] * b[0], a[1] * b[1], a[0] * b[2] + a[2] * b[0], a[1] * b[2] + a[2] * b[1], a[2] * b[2]]

    V = []
    for H in Hs:
        H = S @ H
        H = H / np.linalg.norm(H[:, 0])
        h1, h2 = H[:, 0], H[:, 1]
        V += [row(h1, h2), np.subtract(row(h1, h1), row(h2, h2))]
    b11, b22, b13, b23, b33 = np.linalg.svd(np.array(V))[2][-1]
    cx, cy = -b13 / b11, -b23 / b22
    lam = b33 - b13**2 / b11 - b23**2 / b22
    return np.linalg.inv(S) @ camera_matrix(np.sqrt(lam / b11), np.sqrt(lam / b22), cx, cy)


def pose_from_homography(K, H) -> np.ndarray:
    """T_cam_board, with the board in front of the camera."""
    A = np.linalg.inv(K) @ H
    A = A / np.mean(np.linalg.norm(A[:, :2], axis=0))
    if A[2, 2] < 0:
        A = -A
    R = project_to_so3(np.column_stack([A[:, 0], A[:, 1], np.cross(A[:, 0], A[:, 1])]))
    return make_transform(R, A[:, 2])


def rms_error(K, dist, poses, board, images) -> float:
    """Root mean square distance in pixels between the images and what the camera model predicts."""
    d2 = [np.sum((project(K, dist, T, board) - uv) ** 2, axis=1) for T, uv in zip(poses, images)]
    return float(np.sqrt(np.mean(d2)))


def calibrate(board, images, iters: int = 15):
    """(K, (k1, k2), poses) from a flat board (N, 3) with z = 0 and its (N, 2) pixels in 3+ views.
    Homographies give a first guess without distortion. Gauss-Newton then changes everything at once
    (fx, fy, cx, cy, k1, k2 and six numbers per view) to make the pixel errors smallest."""
    board = np.asarray(board, dtype=float)
    Hs = [homography(board[:, :2], uv) for uv in images]
    K = intrinsics_from_homographies(Hs)
    poses = [pose_from_homography(K, H) for H in Hs]
    cam = np.array([K[0, 0], K[1, 1], K[0, 2], K[1, 2], 0.0, 0.0])
    ext = [np.concatenate([log_so3(T[:3, :3]), T[:3, 3]]) for T in poses]

    def view(cam, e):
        return project(camera_matrix(*cam[:4]), cam[4:], make_transform(exp_so3(e[:3]), e[3:]), board).ravel()

    n = 2 * len(board)
    step = np.array([1e-3] * 4 + [1e-6] * 2)
    for _ in range(iters):
        J = np.zeros((n * len(images), 6 + 6 * len(images)))
        r = np.concatenate([np.ravel(uv) - view(cam, e) for uv, e in zip(images, ext)])
        for i, e in enumerate(ext):
            rows = slice(i * n, (i + 1) * n)
            for j in range(6):
                d = np.eye(6)[j] * step[j]
                J[rows, j] = (view(cam + d, e) - view(cam - d, e)) / (2 * step[j])
                d = np.eye(6)[j] * 1e-6
                J[rows, 6 + 6 * i + j] = (view(cam, e + d) - view(cam, e - d)) / 2e-6
        delta = np.linalg.lstsq(J, r, rcond=None)[0]
        cam = cam + delta[:6]
        ext = [e + delta[6 + 6 * i:12 + 6 * i] for i, e in enumerate(ext)]
        if np.max(np.abs(delta)) < 1e-9:
            break
    poses = [make_transform(exp_so3(e[:3]), e[3:]) for e in ext]
    return camera_matrix(*cam[:4]), (float(cam[4]), float(cam[5])), poses
