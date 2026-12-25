import numpy as np
import pytest

from labs.manipulators.toolbox import (
    UR5E_DH, exp_so3, fk_dh, log_so3, make_transform, transform_inverse,
)
from labs.manipulators.toolbox.sim import KinematicSim, MujocoSim, mujoco_available

needs_mujoco = pytest.mark.skipif(not mujoco_available(), reason="optional: needs mujoco")
Q0 = np.array([0.3, -1.2, 1.5, -1.87, -1.57, 0.2])
X = make_transform(exp_so3([0.05, 0.1, 1.5]), [0.0, -0.06, 0.04])                    # the camera on the hand
WRONG_X = X @ make_transform(exp_so3(np.radians(10) * np.array([0.6, 0.6, 0.53])), [0.01, -0.01, 0.01])
BOARD = fk_dh(UR5E_DH, Q0) @ X @ make_transform(np.eye(3), [0, 0, 0.45])            # 45 cm in front of the camera
MARKS = (BOARD[:3, :3] @ np.array([[0.05, 0.05, 0], [-0.05, 0.05, 0], [-0.05, -0.05, 0], [0.05, -0.05, 0]]).T).T + BOARD[:3, 3]


def stops(n, turn=0.0, shift=0.0):
    """n arm poses and the board as the camera sees it from each, with measurement noise if asked."""
    r = np.random.default_rng(2)
    hands = [fk_dh(UR5E_DH, Q0 + r.uniform(-0.35, 0.35, 6)) for _ in range(n)]
    cams = [make_transform(exp_so3(turn * r.normal(size=3)), shift * r.normal(size=3)) @ transform_inverse(H @ X) @ BOARD for H in hands]
    return hands, cams


def off(T):
    """(metres, degrees) between T and the true X."""
    return np.linalg.norm(T[:3, 3] - X[:3, 3]), np.degrees(np.linalg.norm(log_so3(T[:3, :3].T @ X[:3, :3])))


def test_relative_motions(impl):
    As, Bs = impl.relative_motions(*stops(4))
    assert len(As) == len(Bs) == 6, "4 stops make 6 pairs"
    for A, B in zip(As, Bs):
        np.testing.assert_allclose(A @ X, X @ B, atol=1e-12, err_msg="A X = X B")


def test_hand_eye_exact(impl):
    As, Bs = impl.relative_motions(*stops(3))
    np.testing.assert_allclose(impl.hand_eye_rotation(As, Bs), X[:3, :3], atol=1e-9, err_msg="three stops are enough")
    np.testing.assert_allclose(impl.hand_eye(As, Bs), X, atol=1e-9)


def test_hand_eye_with_noise(impl):
    hands, cams = stops(20, turn=0.002, shift=0.0005)
    T = impl.hand_eye(*impl.relative_motions(hands, cams))
    metres, degrees = off(T)
    assert metres < 0.002 and degrees < 0.3, f"{1000 * metres:.1f} mm and {degrees:.2f} deg off"
    assert impl.board_spread(hands, T, cams) < 0.006


def test_board_spread(impl):
    hands, cams = stops(10)
    assert impl.board_spread(hands, X, cams) < 1e-12, "the right X puts the board in one place"
    assert impl.board_spread(hands, WRONG_X, cams) > 0.02, "a wrong X makes it wander"


def test_interaction_matrix(impl, rng):
    T = fk_dh(UR5E_DH, Q0) @ X
    s = impl.image_points(transform_inverse(T), MARKS)
    np.testing.assert_allclose(s[0], [0.05 / 0.45, 0.05 / 0.45, 0.45], atol=1e-12, err_msg="(x/Z, y/Z, Z) in the camera frame")
    L, h = impl.interaction_matrix(s), 1e-6
    assert L.shape == (8, 6)
    for _ in range(10):
        V = rng.uniform(-1, 1, 6)

        def seen(dt):
            return impl.image_points(transform_inverse(T @ make_transform(exp_so3(V[3:] * dt), V[:3] * dt)), MARKS)[:, :2].ravel()

        np.testing.assert_allclose(L @ V, (seen(h) - seen(-h)) / (2 * h), atol=1e-6, err_msg="moving the camera a little must change the image like L V")


def test_servo_velocity(impl):
    s = impl.image_points(transform_inverse(fk_dh(UR5E_DH, Q0) @ X), MARKS)
    np.testing.assert_allclose(impl.servo_velocity(s, s[:, :2], 1.0), np.zeros(6), atol=1e-12)
    V = impl.servo_velocity(s, 1.1 * s[:, :2], 1.0)
    assert V[2] > 0.02 and np.abs(np.delete(V, 2)).max() < 1e-9, "the marks should look bigger: move straight ahead"


def test_hand_velocity(impl, rng):
    T, h = fk_dh(UR5E_DH, Q0), 1e-6
    for _ in range(5):
        V = rng.uniform(-1, 1, 6)
        got = impl.hand_velocity(V, T, X)
        T2 = T @ X @ make_transform(exp_so3(V[3:] * h), V[:3] * h) @ transform_inverse(X)
        np.testing.assert_allclose(got[:3], (T2[:3, 3] - T[:3, 3]) / h, atol=1e-5, err_msg="the hand's own speed, in base axes")
        np.testing.assert_allclose(got[3:], log_so3(T2[:3, :3] @ T[:3, :3].T) / h, atol=1e-5)


def run(impl, sim, believed):
    camera = lambda T: impl.image_points(transform_inverse(T @ X), MARKS)  # noqa: E731  the real camera sits at X
    wanted = camera(fk_dh(UR5E_DH, Q0))[:, :2]
    errors = impl.servo(sim, camera, believed, wanted)
    return np.asarray(errors), np.linalg.norm(sim.ee_pose()[:3, 3] - fk_dh(UR5E_DH, Q0)[:3, 3])


START = Q0 + np.array([0.15, -0.1, 0.12, 0.1, -0.1, 0.4])


def test_servo(impl):
    errors, miss = run(impl, KinematicSim(UR5E_DH, START), X)
    assert len(errors) == 200 and errors[0] > 0.4
    assert errors[50] < 0.2 * errors[0], "gain 2: after 1 s about exp(-2) = 14% of the error is left"
    assert miss < 0.0005, f"the hand ends {1000 * miss:.2f} mm from where the picture was taken"


@needs_mujoco
def test_servo_in_mujoco_forgives_a_wrong_hand_eye(impl):
    errors, miss = run(impl, MujocoSim(UR5E_DH, START), WRONG_X)
    assert errors[-1] < 2e-3 * errors[0] and miss < 0.0005, \
        f"X is 10 degrees wrong, yet looking again every step brings the hand within 0.5 mm (got {1000 * miss:.2f} mm)"
