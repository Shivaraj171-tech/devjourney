"""Lab 32 reference solution: hand-eye calibration (A X = X B) and image-based visual servoing."""

from __future__ import annotations

import numpy as np

from labs.manipulators.lab01_rotations.solution import project_to_so3, skew
from labs.manipulators.lab03_axis_angle.solution import log_so3
from labs.manipulators.lab05_transforms.solution import make_transform, transform_inverse


def relative_motions(T_base_hand, T_cam_board):
    """(As, Bs) between every pair of stops i < j: A = how the hand moved, seen from the hand, and
    B = how the camera moved, seen from the camera. The board doesn't move, so A X = X B."""
    As, Bs = [], []
    for i in range(len(T_base_hand)):
        for j in range(i + 1, len(T_base_hand)):
            As.append(transform_inverse(T_base_hand[i]) @ T_base_hand[j])
            Bs.append(np.asarray(T_cam_board[i]) @ transform_inverse(T_cam_board[j]))
    return As, Bs


def hand_eye_rotation(As, Bs) -> np.ndarray:
    """R_X that best turns the rotation vectors of the Bs into those of the As: log R_A = R_X log R_B."""
    M = sum(np.outer(log_so3(A[:3, :3]), log_so3(B[:3, :3])) for A, B in zip(As, Bs))
    return project_to_so3(M)


def hand_eye(As, Bs) -> np.ndarray:
    """T_hand_cam: the rotation first, then t from (R_A - I) t = R_X t_B - t_A in least squares."""
    R = hand_eye_rotation(As, Bs)
    C = np.vstack([A[:3, :3] - np.eye(3) for A in As])
    d = np.concatenate([R @ B[:3, 3] - A[:3, 3] for A, B in zip(As, Bs)])
    return make_transform(R, np.linalg.lstsq(C, d, rcond=None)[0])


def board_spread(T_base_hand, X, T_cam_board) -> float:
    """The board stands still, so every stop should put it at the same place in the base frame.
    Returns the largest distance of its origin from the mean [m]."""
    p = np.array([(H @ X @ C)[:3, 3] for H, C in zip(T_base_hand, T_cam_board)])
    return float(np.max(np.linalg.norm(p - p.mean(axis=0), axis=1)))


def image_points(T_cam_base, points) -> np.ndarray:
    """(N, 3) (x, y, Z): image coordinates at focal length 1, and the depth, of points in the base frame."""
    P = np.asarray(points, dtype=float) @ T_cam_base[:3, :3].T + T_cam_base[:3, 3]
    return np.column_stack([P[:, :2] / P[:, 2:], P[:, 2]])


def interaction_matrix(xyZ) -> np.ndarray:
    """(2N, 6): d(x1, y1, x2, y2, ...)/dt = L [v; w], the camera's velocity in its own axes."""
    rows = []
    for x, y, Z in xyZ:
        rows.append([-1 / Z, 0, x / Z, x * y, -(1 + x * x), y])
        rows.append([0, -1 / Z, y / Z, 1 + y * y, -x * y, -x])
    return np.array(rows)


def servo_velocity(xyZ, wanted_xy, gain: float) -> np.ndarray:
    """[v; w] of the camera that makes the image error shrink like exp(-gain t)."""
    e = (np.asarray(xyZ)[:, :2] - wanted_xy).ravel()
    return -gain * np.linalg.pinv(interaction_matrix(xyZ)) @ e


def hand_velocity(V_cam, T_base_hand, X) -> np.ndarray:
    """The camera's [v; w] in camera axes -> the hand's [v; w] in base axes, ready for lab 09's
    [Jv; Jw]. Both sit on one rigid body: v_hand = v_cam - w x (p_cam - p_hand)."""
    T_base_cam = T_base_hand @ X
    R = T_base_cam[:3, :3]
    v, w = R @ V_cam[:3], R @ V_cam[3:]
    return np.concatenate([v - skew(w) @ (T_base_cam[:3, 3] - T_base_hand[:3, 3]), w])


def servo(sim, camera, X, wanted_xy, gain: float = 2.0, dt: float = 0.02, duration: float = 4.0) -> np.ndarray:
    """Look, compute, move, every dt. camera(T_base_hand) returns the (x, y, Z) it sees. X is where we
    believe the camera sits on the hand. Returns the image error norm before each move."""
    errors = []
    for _ in range(int(round(duration / dt))):
        T = sim.ee_pose()
        seen = camera(T)
        errors.append(np.linalg.norm(seen[:, :2] - wanted_xy))
        V = hand_velocity(servo_velocity(seen, wanted_xy, gain), T, X)
        sim.step(np.linalg.lstsq(sim.jacobian(), V, rcond=None)[0], dt)
    return np.array(errors)
