import numpy as np
import pytest

from labs.manipulators.toolbox import exp_so3, transform_points
from labs.manipulators.toolbox.depth import BAR, BLOCK, K, camera_pose, lying, picture
from labs.manipulators.toolbox.sim import mujoco_available

needs_mujoco = pytest.mark.skipif(not mujoco_available(), reason="optional: needs mujoco")
TILT = (0.05, -0.03)
NORMAL = lying(0, 0, 0, TILT)[:3, 2]


def degrees_off(n):
    return np.degrees(np.arccos(min(1.0, float(n @ NORMAL))))


def scan(impl, parts, seed):
    """The thinned cloud of a picture, in the arm's base frame."""
    depth, _ = picture(parts, TILT, np.random.default_rng(seed))
    return impl.thin(transform_points(camera_pose(), impl.cloud(depth, K)), 0.005)


def test_cloud(impl):
    k = np.array([[100.0, 0, 1], [0, 200.0, 1], [0, 0, 1]])
    depth = np.array([[0.0, 2.0, 0.0], [1.0, 0.0, 4.0]])
    np.testing.assert_allclose(impl.cloud(depth, k), [[0, -0.01, 2], [-0.01, 0, 1], [0.04, 0, 4]],
                               err_msg="row by row; u is the column, v is the row, and a 0 gives no point")


def test_thin(impl):
    points = np.array([[0.001, 0.001, 0], [0.009, 0.003, 0], [-0.001, 0.001, 0], [0.011, 0.001, 0]])
    got = np.asarray(impl.thin(points, 0.01))
    got = got[np.argsort(got[:, 0])]
    np.testing.assert_allclose(got, [[-0.001, 0.001, 0], [0.005, 0.002, 0], [0.011, 0.001, 0]], atol=1e-12,
                               err_msg="-0.001 and 0.001 are in different cubes: use floor, int() cuts towards 0")


def test_best_plane_and_heights(impl, rng):
    n = np.array([0.6, 0.0, 0.8])
    a, b = np.array([0.8, 0, -0.6]), np.array([0, 1.0, 0])
    points = 0.3 * n + rng.uniform(-1, 1, (50, 1)) * a + rng.uniform(-1, 1, (50, 1)) * b
    got = impl.best_plane(points)
    np.testing.assert_allclose(got[0], n, atol=1e-12, err_msg="length 1 and pointing up, also for a steep plane")
    assert got[1] == pytest.approx(0.3)
    np.testing.assert_allclose(impl.heights(got, [0.5 * n, 0.1 * n]), [0.2, -0.2], atol=1e-12, err_msg="above is positive")


def test_tries_needed(impl):
    assert impl.tries_needed(0.5) == 52
    assert impl.tries_needed(0.3, 0.99) == 169


def test_find_table_ignores_the_box(impl, rng):
    table = np.column_stack([rng.uniform(-1, 1, (600, 2)), 0.001 * rng.standard_normal(600)])
    lid = np.column_stack([rng.uniform(0, 0.8, (400, 2)), 0.3 + 0.001 * rng.standard_normal(400)])
    points = rng.permutation(np.vstack([table, lid]))
    n, d = impl.find_table(points, np.random.default_rng(0))
    assert n[2] > 0.99999 and abs(d) < 1e-3, "the table has more points than the lid, so it wins"
    assert impl.best_plane(points)[0][2] < 0.99, "(and a plane through all points lies wrong)"
    n, d = impl.find_table(np.vstack([np.linspace([0, 0, 0], [1, 0, 0], 5), [[0, 1, 0], [0.3, 1, 0]]]), np.random.default_rng(0), 40)
    assert abs(n[2]) == pytest.approx(1), "three points in a line give no plane, so skip them"


def test_heaps(impl):
    chain = np.column_stack([np.arange(30) * 0.01, np.zeros(30), np.zeros(30)])
    other = chain[:12] + [0, 0.05, 0]
    stray = np.array([[1.0, 1, 1]])
    mixed = np.vstack([other, stray, chain])[np.random.default_rng(0).permutation(43)]
    got = impl.heaps(mixed, 0.011)
    assert [len(h) for h in got] == [30, 12], "largest first, a chain of small steps is one heap, and the stray point is gone"
    assert np.ptp(got[0][:, 0]) == pytest.approx(0.29) and got[0].shape == (30, 3)


def test_box_around(impl, rng):
    top = np.column_stack([rng.uniform(-0.08, 0.08, 3000), rng.uniform(-0.02, 0.02, 3000), rng.uniform(0, 0.03, 3000)])
    for yaw in (0.4, -1.2, 1.5):
        heap = top @ exp_so3([0, 0, yaw]).T + [0.3, -0.2, 0.1]
        box = impl.box_around(heap, (np.array([0, 0, 1.0]), 0.1))
        assert box["yaw"] == pytest.approx(yaw, abs=0.02), "the angle of the LONG side"
        np.testing.assert_allclose(box["size"], [0.16, 0.04, 0.03], atol=0.003)
        np.testing.assert_allclose(box["centre"], [0.3, -0.2, 0.1], atol=0.002, err_msg="on the plane")


@needs_mujoco
def test_table_under_a_crate(impl):
    crate = ([((0.0, 0.0, 0.10), (0.15, 0.12, 0.10))], lying(-0.42, 0.0, 0.2, TILT))
    points = scan(impl, [crate], 0)
    wrong, right = impl.best_plane(points), impl.find_table(points, np.random.default_rng(0))
    assert degrees_off(wrong[0]) > 3, "the crate pulls a plane through all points up"
    assert degrees_off(right[0]) < 0.05 and abs(right[1]) < 0.001


@needs_mujoco
def test_block_and_bar_in_a_mujoco_picture(impl):
    parts = [(BLOCK, lying(-0.38, 0.05, 0.5, TILT)), (BAR, lying(-0.60, 0.10, -0.4, TILT))]
    points = scan(impl, parts, 3)
    plane = impl.find_table(points, np.random.default_rng(0))
    found = impl.heaps(points[impl.heights(plane, points) > 0.006], 0.018)
    assert len(found) == 2, f"two parts, but {len(found)} heaps"
    for heap, (_, pose), yaw, size in zip(found, parts[::-1], (-0.4, 0.5), ((0.16, 0.03, 0.03), (0.07, 0.05, 0.04))):
        box = impl.box_around(heap, plane)
        assert np.linalg.norm(box["centre"] - pose[:3, 3]) < 0.004
        assert abs(box["yaw"] - yaw) < np.radians(4)
        np.testing.assert_allclose(box["size"], size, atol=0.007)
