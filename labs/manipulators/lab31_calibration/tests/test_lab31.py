import numpy as np
import pytest

from labs.manipulators.toolbox import exp_so3, is_rotation_matrix, make_transform

DIST = (-0.25, 0.08)
BOARD = np.array([[0.03 * x - 0.12, 0.03 * y - 0.09, 0.0] for y in range(7) for x in range(9)])  # 9 x 7 corners


def camera(impl):
    return impl.camera_matrix(820.0, 815.0, 655.0, 350.0)


def views(n=10):
    r = np.random.default_rng(0)
    return [make_transform(exp_so3([*r.uniform(-0.6, 0.6, 2), r.uniform(-0.5, 0.5)]),
                           [r.uniform(-0.12, 0.12), r.uniform(-0.06, 0.06), r.uniform(0.35, 0.55)]) for _ in range(n)]


def test_distort_and_undistort(impl, rng):
    np.testing.assert_allclose(impl.distort([[0.5, 0.0], [0.3, 0.4]], -0.2, 0.1), [[0.478125, 0], [0.286875, 0.3825]],
                               err_msg="r^2 = 0.25 for both: the factor is 1 - 0.05 + 0.00625 = 0.95625")
    xy = rng.uniform(-0.6, 0.6, (50, 2))
    np.testing.assert_allclose(impl.undistort(impl.distort(xy, *DIST), *DIST), xy, atol=1e-8)


def test_project(impl):
    K = camera(impl)
    T = make_transform(np.eye(3), [0.1, 0, 2.0])
    np.testing.assert_allclose(impl.project(K, (0, 0), T, [[0, 0, 0], [0.1, 0.4, 0]]), [[696, 350], [737, 513]],
                               err_msg="u = fx X/Z + cx, v = fy Y/Z + cy, with the point first moved into the camera frame")
    got = impl.project(K, (-0.2, 0.1), make_transform(np.eye(3), [0, 0, 1.0]), [[0.5, 0, 0]])
    np.testing.assert_allclose(got, [[820 * 0.478125 + 655, 350]], err_msg="the lens bends the ideal point before K")


def test_back_project(impl):
    K = camera(impl)
    T = views(1)[0]
    P = BOARD @ T[:3, :3].T + T[:3, 3]
    got = impl.back_project(K, DIST, impl.project(K, DIST, T, BOARD), P[:, 2])
    np.testing.assert_allclose(got, P, atol=1e-8, err_msg="pixel + depth must give the point back")


def test_homography(impl):
    H = np.array([[800.0, 30, 400], [-20, 790, 300], [0.1, -0.2, 1]])
    p = np.column_stack([BOARD[:, :2], np.ones(len(BOARD))]) @ H.T
    np.testing.assert_allclose(impl.homography(BOARD[:, :2], p[:, :2] / p[:, 2:]), H, rtol=1e-6, atol=1e-6)
    four = [0, 8, 54, 62]
    np.testing.assert_allclose(impl.homography(BOARD[four, :2], (p[:, :2] / p[:, 2:])[four]), H, rtol=1e-5, atol=1e-5,
                               err_msg="the four corners are enough")


def test_intrinsics_and_pose(impl):
    K, Ts = camera(impl), views()
    Hs = [impl.homography(BOARD[:, :2], impl.project(K, (0, 0), T, BOARD)) for T in Ts]
    np.testing.assert_allclose(impl.intrinsics_from_homographies(Hs), K, atol=1e-4, err_msg="no distortion: exact")
    np.testing.assert_allclose(impl.intrinsics_from_homographies(Hs[:3]), K, atol=1e-3, err_msg="three views are enough")
    for T, H in zip(Ts, Hs):
        for sign in (1, -1):
            got = impl.pose_from_homography(K, sign * H)
            np.testing.assert_allclose(got, T, atol=1e-6, err_msg="H and -H are the same map; the board is in front")
        assert is_rotation_matrix(got[:3, :3])


def test_rms_error(impl):
    K, Ts = camera(impl), views(2)
    images = [impl.project(K, DIST, T, BOARD) for T in Ts]
    assert impl.rms_error(K, DIST, Ts, BOARD, images) < 1e-12
    assert impl.rms_error(K, DIST, Ts, BOARD, [uv + [0.3, 0.4] for uv in images]) == pytest.approx(0.5), "a distance per point"


def test_calibrate_exact(impl):
    K, Ts = camera(impl), views(5)
    K2, dist, poses = impl.calibrate(BOARD, [impl.project(K, DIST, T, BOARD) for T in Ts])
    np.testing.assert_allclose(K2, K, atol=1e-4)
    np.testing.assert_allclose(dist, DIST, atol=1e-6)
    np.testing.assert_allclose(poses, Ts, atol=1e-6)


def test_calibrate_with_noise(impl):
    K, Ts = camera(impl), views()
    r = np.random.default_rng(1)
    images = [impl.project(K, DIST, T, BOARD) + 0.3 * r.normal(size=(len(BOARD), 2)) for T in Ts]
    K2, dist, poses = impl.calibrate(BOARD, images)
    assert abs(K2[0, 0] - 820) < 4 and abs(K2[1, 1] - 815) < 4, "focal lengths within half a percent"
    assert np.abs(K2[:2, 2] - [655, 350]).max() < 6
    np.testing.assert_allclose(dist, DIST, atol=0.03)
    rms = impl.rms_error(K2, dist, poses, BOARD, images)
    assert 0.3 < rms < 0.45, f"rms {rms:.2f} px: noise of 0.3 px in u and in v leaves about 0.3 sqrt(2) = 0.42"
