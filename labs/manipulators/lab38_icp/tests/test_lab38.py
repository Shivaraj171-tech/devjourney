import numpy as np
import pytest

from labs.manipulators.lab37_depth import solution as lab37
from labs.manipulators.toolbox import exp_so3, log_so3, make_transform, transform_points
from labs.manipulators.toolbox.depth import BLOCK, BRACKET, K, camera_pose, lying, picture, surface
from labs.manipulators.toolbox.sim import mujoco_available

needs_mujoco = pytest.mark.skipif(not mujoco_available(), reason="optional: needs mujoco")
TILT = (0.05, -0.03)
DRAWING = surface(BRACKET)


def off(T, true):
    """(metres, degrees) between two poses."""
    E = np.linalg.inv(true) @ T
    return np.linalg.norm(E[:3, 3]), np.degrees(np.linalg.norm(log_so3(E[:3, :3])))


def seen_from_one_side():
    """The top and one side of a bracket, without noise, and its pose."""
    T = lying(-0.5, 0.03, 0.9, TILT)
    return transform_points(T, DRAWING[(DRAWING[:, 1] < -0.0149) | (DRAWING[:, 2] > 0.0199)]), T


def heap(parts, seed):
    """(points of the largest thing on the table, the table) in one noisy picture."""
    rng = np.random.default_rng(seed)
    depth, _ = picture(parts, TILT, rng)
    points = lab37.thin(transform_points(camera_pose(), lab37.cloud(depth, K)), 0.005)
    plane = lab37.find_table(points, rng)
    return lab37.heaps(points[lab37.heights(plane, points) > 0.006], 0.018)[0], plane


def test_rigid_fit(impl, rng):
    P = rng.standard_normal((20, 3))
    T = make_transform(exp_so3([0.4, -2.0, 1.1]), [0.3, -0.2, 5.0])
    np.testing.assert_allclose(impl.rigid_fit(P, transform_points(T, P)), T, atol=1e-12)
    flat = P * [1, 1, 0]
    noisy = flat + 1e-3 * rng.standard_normal((20, 3))
    assert np.linalg.det(impl.rigid_fit(flat, noisy)[:3, :3]) == pytest.approx(1)
    assert np.linalg.det(impl.rigid_fit(P, P * [1, 1, -1])[:3, :3]) == pytest.approx(1), "a part can't be mirrored: det must be +1"


def test_nearest(impl, rng):
    A, B = rng.standard_normal((40, 3)), rng.standard_normal((30, 3))
    index, distance = impl.nearest(A, B)
    all_of_them = np.linalg.norm(A[:, None] - B, axis=2)
    np.testing.assert_array_equal(index, all_of_them.argmin(axis=1))
    np.testing.assert_allclose(distance, all_of_them.min(axis=1), atol=1e-9)


def test_normals(impl):
    ball = np.random.default_rng(0).standard_normal((800, 3))
    ball /= np.linalg.norm(ball, axis=1)[:, None]
    N = np.asarray(impl.normals(ball))
    np.testing.assert_allclose(np.linalg.norm(N, axis=1), 1)
    assert np.median(np.abs(np.sum(N * ball, axis=1))) > 0.99, "on a ball the normal points along the radius"


def test_slide_step(impl, rng):
    Q, N = rng.standard_normal((60, 3)), rng.standard_normal((60, 3))
    N /= np.linalg.norm(N, axis=1)[:, None]
    T = make_transform(exp_so3([0.002, -0.003, 0.001]), [0.004, 0.001, -0.002])
    P = transform_points(np.linalg.inv(T), Q)
    np.testing.assert_allclose(impl.slide_step(P, Q, N), T, atol=5e-5, err_msg="it should bring P back onto Q (check the order (w, v))")
    slid = Q + np.cross(N, rng.standard_normal((60, 3)))
    np.testing.assert_allclose(impl.slide_step(slid, Q, N), np.eye(4), atol=1e-9, err_msg="sliding along the surface costs nothing")


def test_settle(impl):
    seen, T = seen_from_one_side()
    rough = T @ make_transform(exp_so3([0.05, -0.05, 0.15]), [0.004, -0.004, 0.003])
    N = impl.normals(DRAWING)
    np.testing.assert_allclose(impl.settle(DRAWING, seen, rough, 0), rough, atol=1e-12, err_msg="no rounds, no motion")
    plane, point = off(impl.settle(DRAWING, seen, rough, 10, "plane", N), T), off(impl.settle(DRAWING, seen, rough, 10), T)
    assert plane[0] < 5e-4 and plane[1] < 0.3, "ten rounds of plane are enough here"
    assert point[1] < off(rough, T)[1], "point gets nearer as well, but slowly"


def test_miss_and_guesses(impl):
    seen, T = seen_from_one_side()
    assert impl.miss(DRAWING, seen, T) < 1e-7
    up = make_transform(np.eye(3), 0.5 * T[:3, 2]) @ T
    assert impl.miss(DRAWING, seen, up) > 0.4, "from the seen points to the drawing"
    plane = (T[:3, 2], 0.0)
    poses = impl.guesses(DRAWING, seen, plane, 6)
    assert len(poses) == 6
    for G in poses:
        np.testing.assert_allclose(G[:3, :3] @ G[:3, :3].T, np.eye(3), atol=1e-12)
        np.testing.assert_allclose(G[:3, 2], plane[0], atol=1e-12, err_msg="upright")
        assert G[:3, 3] @ plane[0] == pytest.approx(0, abs=1e-12), "standing on the table"
    turn = np.degrees(np.linalg.norm(log_so3(poses[0][:3, :3].T @ poses[1][:3, :3])))
    assert turn == pytest.approx(60), "six guesses are 60 degrees apart"


@needs_mujoco
def test_any_way_it_lies(impl):
    for seed, angle in enumerate((0.3, 2.0, -2.5)):
        T = lying(-0.5, 0.0, angle, TILT)
        seen, plane = heap([(BRACKET, T)], seed)
        got = impl.find_part(DRAWING, seen, plane)
        assert got is not None, "it is a bracket, so there is a pose"
        metres, degrees = off(got, T)
        assert metres < 0.004 and degrees < 4, f"turned by {angle}: {1000 * metres:.1f} mm and {degrees:.1f} degrees off"


@needs_mujoco
def test_not_a_bracket(impl):
    seen, plane = heap([(BLOCK, lying(-0.5, 0.0, 0.3, TILT))], 0)
    assert impl.find_part(DRAWING, seen, plane) is None, "this is a block"
    assert impl.find_part(surface(BLOCK), seen, plane) is not None
